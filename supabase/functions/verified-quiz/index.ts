import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function parseKeyMap(value: string | undefined): Record<string, string> {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const value = crypto.getRandomValues(new Uint32Array(1))[0];
    const j = value % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function safeMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : "Permintaan tidak dapat diproses.";
  const allowed = [
    "quiz_attempt_not_found",
    "quiz_attempt_expired",
    "all_questions_must_be_answered_once",
    "duplicate_or_missing_quiz_answer",
    "selected_option_out_of_range",
    "quiz_question_unavailable"
  ];
  return allowed.find((item) => message.includes(item)) || "Quiz tidak dapat diproses. Silakan mulai ulang.";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) return json({ ok: false, error: "authentication_required" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const publishableKeys = parseKeyMap(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS"));
    const secretKeys = parseKeyMap(Deno.env.get("SUPABASE_SECRET_KEYS"));
    const publishableKey = publishableKeys.default || Deno.env.get("SUPABASE_ANON_KEY") || "";
    const adminKey = secretKeys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

    if (!supabaseUrl || !publishableKey || !adminKey) {
      console.error("verified-quiz server configuration is incomplete");
      return json({ ok: false, error: "server_configuration_incomplete" }, 503);
    }

    const userClient = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(token);
    const user = userData?.user;
    if (userError || !user || user.is_anonymous) {
      return json({ ok: false, error: "registered_user_required" }, 401);
    }

    const admin = createClient(supabaseUrl, adminKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });

    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ ok: false, error: "invalid_request_body" }, 400);
    }

    if (body.action === "start") {
      const subjectId = String(body.subjectId || "");
      if (!/^[a-z0-9_-]{1,32}$/.test(subjectId)) {
        return json({ ok: false, error: "invalid_subject" }, 400);
      }

      const { data: bank, error: bankError } = await admin
        .from("verified_quiz_questions")
        .select("id,prompt,options")
        .eq("subject_id", subjectId)
        .eq("active", true);
      if (bankError) throw bankError;
      if (!bank || bank.length < 3) {
        return json({ ok: false, error: "verified_quiz_bank_unavailable" }, 404);
      }

      const selected = shuffle(bank).slice(0, Math.min(6, bank.length));
      const snapshot = selected.map((question: any) => ({
        question_id: question.id,
        option_order: shuffle(question.options.map((_: string, index: number) => index))
      }));

      const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
      const { data: attemptId, error: attemptError } = await admin.rpc("create_verified_quiz_attempt", {
        p_user_id: user.id,
        p_subject_id: subjectId,
        p_question_snapshot: snapshot,
        p_expires_at: expiresAt
      });
      if (attemptError) {
        if (String(attemptError.message || "").includes("daily_attempt_limit_reached")) {
          return json({ ok: false, error: "daily_attempt_limit_reached" }, 429);
        }
        throw attemptError;
      }

      const questions = selected.map((question: any, index: number) => ({
        questionId: question.id,
        prompt: question.prompt,
        options: snapshot[index].option_order.map((originalIndex: number) => question.options[originalIndex])
      }));

      return json({
        ok: true,
        attemptId,
        subjectId,
        expiresAt,
        questions
      });
    }

    if (body.action === "summary") {
      const { data: attempts, error: attemptsError } = await admin
        .from("verified_quiz_attempts")
        .select("submitted_at,xp_awarded")
        .eq("user_id", user.id)
        .not("submitted_at", "is", null)
        .order("submitted_at", { ascending: false })
        .limit(500);
      if (attemptsError) throw attemptsError;
      const dayKey = (value: string) => {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "";
        const parts = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit"
        }).formatToParts(date);
        const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
        return values.year + "-" + values.month + "-" + values.day;
      };
      const days = new Set((attempts || []).map((row: any) => dayKey(row.submitted_at)).filter(Boolean));
      const today = dayKey(new Date().toISOString());
      const yesterdayDate = new Date(today + "T00:00:00Z");
      yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
      const yesterday = yesterdayDate.toISOString().slice(0, 10);
      let cursor = days.has(today) ? today : days.has(yesterday) ? yesterday : "";
      let streak = 0;
      while (cursor && days.has(cursor)) {
        streak++;
        const date = new Date(cursor + "T00:00:00Z");
        date.setUTCDate(date.getUTCDate() - 1);
        cursor = date.toISOString().slice(0, 10);
      }
      const last30 = new Date();
      last30.setDate(last30.getDate() - 30);
      return json({
        ok: true,
        summary: {
          completedVerifiedAttempts: (attempts || []).length,
          verifiedStudyDays30: [...days].filter(day => day >= dayKey(last30.toISOString())).length,
          streakDays: streak,
          latestVerifiedAt: attempts?.[0]?.submitted_at || null,
          serverVerified: true,
          timezone: "Asia/Jakarta"
        }
      });
    }

    if (body.action === "submit") {
      const attemptId = String(body.attemptId || "");
      const answers = body.answers;
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(attemptId)) {
        return json({ ok: false, error: "invalid_attempt_id" }, 400);
      }
      if (!Array.isArray(answers) || answers.length < 1 || answers.length > 10 ||
          answers.some((answer) =>
            !answer || typeof answer !== "object" ||
            typeof answer.question_id !== "string" ||
            !Number.isInteger(answer.selected_option)
          )) {
        return json({ ok: false, error: "invalid_answers" }, 400);
      }

      const { data, error } = await admin.rpc("complete_verified_quiz_attempt", {
        p_user_id: user.id,
        p_attempt_id: attemptId,
        p_answers: answers
      });
      if (error) {
        const message = safeMessage(error);
        const status = message === "Quiz tidak dapat diproses. Silakan mulai ulang." ? 400 : 409;
        return json({ ok: false, error: message }, status);
      }
      return json({ ok: true, result: data });
    }

    return json({ ok: false, error: "unsupported_action" }, 400);
  } catch (error) {
    console.error("verified-quiz request failed:", error instanceof Error ? error.message : "unknown");
    return json({ ok: false, error: "internal_quiz_error" }, 500);
  }
});

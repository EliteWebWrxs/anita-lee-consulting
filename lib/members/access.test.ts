import { describe, expect, it } from "vitest";
import { checkAnyCourseAccess, checkCourseAccess, decideCourseAccess, getSessionState } from "./access";
import { accessRpc, mockSupabase } from "./test-utils";

const COURSE = "course-practice-launch";
const USER = "8b5c3f1e-2a4d-4c6b-9e8f-1a2b3c4d5e6f";

describe("getSessionState", () => {
  it("is not-configured without a Supabase client", async () => {
    expect(await getSessionState(null)).toEqual({ status: "not-configured" });
  });

  it("is signed-out with no claims, invalid claims or an anonymous user", async () => {
    expect((await getSessionState(mockSupabase({ userId: null }).client)).status).toBe("signed-out");
    expect((await getSessionState(mockSupabase({ userId: USER, claimsError: true }).client)).status).toBe("signed-out");
    expect((await getSessionState(mockSupabase({ userId: USER, isAnonymous: true }).client)).status).toBe("signed-out");
  });

  it("returns the verified user", async () => {
    expect(await getSessionState(mockSupabase({ userId: USER }).client)).toEqual({
      status: "signed-in",
      viewer: { userId: USER, email: "member@example.com" },
    });
  });
});

describe("checkCourseAccess", () => {
  it("signed out: denies without calling has_course_access", async () => {
    const { client, rpc } = mockSupabase({ userId: null, rpc: accessRpc([COURSE]) });
    expect(await checkCourseAccess(client, COURSE)).toEqual({ status: "signed-out" });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("signed in without an entitlement: denied", async () => {
    const { client, rpc } = mockSupabase({ userId: USER, rpc: accessRpc([]) });
    expect((await checkCourseAccess(client, COURSE)).status).toBe("denied");
    expect(rpc).toHaveBeenCalledWith("has_course_access", { p_course_key: COURSE });
  });

  it("signed in with an entitlement: granted", async () => {
    const { client } = mockSupabase({ userId: USER, rpc: accessRpc([COURSE]) });
    expect(await checkCourseAccess(client, COURSE)).toEqual({
      status: "granted",
      viewer: { userId: USER, email: "member@example.com" },
    });
  });

  it("refunded (entitlement revoked, so the RPC returns false): denied", async () => {
    const { client } = mockSupabase({
      userId: USER,
      rpc: (fn) => (fn === "has_course_access" ? { data: false, error: null } : { data: null, error: {} }),
    });
    expect((await checkCourseAccess(client, COURSE)).status).toBe("denied");
  });

  it("fails closed on an RPC error, a null result or a thrown error", async () => {
    const errored = mockSupabase({ userId: USER, rpc: () => ({ data: true, error: { message: "boom" } }) });
    expect((await checkCourseAccess(errored.client, COURSE)).status).toBe("denied");
    const nullish = mockSupabase({ userId: USER, rpc: () => ({ data: null, error: null }) });
    expect((await checkCourseAccess(nullish.client, COURSE)).status).toBe("denied");
    const thrown = mockSupabase({
      userId: USER,
      rpc: () => {
        throw new Error("network");
      },
    });
    expect((await checkCourseAccess(thrown.client, COURSE)).status).toBe("denied");
  });

  it("rejects draft or malformed course keys without asking the database", async () => {
    const { client, rpc } = mockSupabase({ userId: USER, rpc: accessRpc([`drafts.${COURSE}`]) });
    expect((await checkCourseAccess(client, `drafts.${COURSE}`)).status).toBe("denied");
    expect((await checkCourseAccess(client, "../etc")).status).toBe("denied");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("not configured: no client means no access", async () => {
    expect(await checkCourseAccess(null, COURSE)).toEqual({ status: "not-configured" });
  });
});

describe("checkAnyCourseAccess", () => {
  it("grants when any containing course is accessible, denies when none or no courses", async () => {
    const { client } = mockSupabase({ userId: USER, rpc: accessRpc(["course-b"]) });
    expect((await checkAnyCourseAccess(client, ["course-a", "course-b"])).status).toBe("granted");
    expect((await checkAnyCourseAccess(client, ["course-a"])).status).toBe("denied");
    expect((await checkAnyCourseAccess(client, [])).status).toBe("denied");
  });
});

describe("decideCourseAccess", () => {
  const signIn = "/sign-in?next=%2Fmembers%2Fcourses%2Fx%2Fy";

  it("redirects signed-out and not-configured visitors to sign in", () => {
    expect(decideCourseAccess({ status: "signed-out" }, signIn)).toEqual({ kind: "redirect", to: signIn });
    expect(decideCourseAccess({ status: "not-configured" }, signIn)).toEqual({ kind: "redirect", to: signIn });
  });

  it("forbids signed-in members without access and allows those with it", () => {
    const viewer = { userId: USER, email: null };
    expect(decideCourseAccess({ status: "denied", viewer }, signIn)).toEqual({ kind: "forbidden" });
    expect(decideCourseAccess({ status: "granted", viewer }, signIn)).toEqual({ kind: "allow", viewer });
  });
});

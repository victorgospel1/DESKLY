/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import schema from "../convex/schema";
import { api } from "../convex/_generated/api";

const modules = import.meta.glob("../convex/**/*.*s");

test("auth + sync + teams end to end", async () => {
  const t = convexTest(schema, modules);

  // accounts
  const a = await t.action(api.auth.signUp, { email: "Victor@Test.com", name: "Victor", password: "password123" });
  expect(a.email).toBe("victor@test.com");
  await expect(t.action(api.auth.signUp, { email: "victor@test.com", name: "X", password: "password123" })).rejects.toThrow(/already exists/);
  await expect(t.action(api.auth.signUp, { email: "bad", name: "X", password: "password123" })).rejects.toThrow(/valid email/);
  await expect(t.action(api.auth.signIn, { email: "victor@test.com", password: "wrongpass1" })).rejects.toThrow(/wrong/);
  const a2 = await t.action(api.auth.signIn, { email: "victor@test.com", password: "password123" });
  expect(a2.token).not.toBe(a.token);

  // sync: push, pull, last-write-wins, delete
  const mk = (rid: string, updatedAt: number, amount: number, deleted = false) => ({ kind: "entry", rid, data: JSON.stringify({ id: rid, amount }), updatedAt, deleted });
  await t.mutation(api.records.push, { token: a.token, items: [mk("e1", 100, 500), mk("e2", 100, 900)] });
  let r = await t.query(api.records.pull, { token: a2.token, since: 0 }); // second device, same account
  expect(r.items.length).toBe(2);
  const cursor = r.cursor;
  await t.mutation(api.records.push, { token: a.token, items: [mk("e1", 200, 777)] });           // newer wins
  await t.mutation(api.records.push, { token: a.token, items: [mk("e2", 50, 1)] });              // older ignored
  r = await t.query(api.records.pull, { token: a2.token, since: cursor });
  expect(r.items.map((i) => [i.rid, JSON.parse(i.data).amount])).toEqual([["e1", 777]]);
  await t.mutation(api.records.push, { token: a.token, items: [mk("e1", 300, 777, true)] });
  r = await t.query(api.records.pull, { token: a2.token, since: r.cursor });
  expect(r.items[0].deleted).toBe(true);
  await expect(t.query(api.records.pull, { token: "nope", since: 0 })).rejects.toThrow(/sign in/i);

  // another user cannot see these records
  const b = await t.action(api.auth.signUp, { email: "ada@test.com", name: "Ada", password: "password123" });
  expect((await t.query(api.records.pull, { token: b.token, since: 0 })).items.length).toBe(0);

  // teams
  const teamId = await t.mutation(api.teams.create, { token: a.token, name: "Nexbyte crew" });
  const mine = await t.query(api.teams.mine, { token: a.token });
  expect(mine[0]).toMatchObject({ name: "Nexbyte crew", members: 1, mine: true });
  await expect(t.query(api.teams.feed, { token: b.token, teamId })).rejects.toThrow(/not in this team/);
  await expect(t.mutation(api.teams.join, { token: b.token, code: "ZZZZZZ" })).rejects.toThrow(/No team/);
  await t.mutation(api.teams.join, { token: b.token, code: mine[0].code.toLowerCase() });
  await t.mutation(api.teams.post, { token: b.token, teamId, text: "Hello team" });
  const feed = await t.query(api.teams.feed, { token: a.token, teamId });
  expect(feed[0]).toMatchObject({ authorName: "Ada", text: "Hello team", mine: false });
  expect((await t.query(api.teams.mine, { token: a.token }))[0].members).toBe(2);
  await t.mutation(api.teams.leave, { token: b.token, teamId });
  await expect(t.mutation(api.teams.post, { token: b.token, teamId, text: "x" })).rejects.toThrow(/not in this team/);
});

import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const a = "00000000-0000-0000-0000-000000000001",
  b = a.slice(0, -1) + "2";
await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
create table auth.users(id uuid primary key); insert into auth.users values ('${a}'),('${b}');
create function auth.uid() returns uuid language sql stable as 'select current_setting(''test.uid'')::uuid';
create table storage.buckets(id text,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(name text,bucket_id text);alter table storage.objects enable row level security;
create function storage.foldername(text) returns text[] language sql immutable as 'select string_to_array($1,''/'')';
grant usage on schema storage,auth to authenticated;
grant all on storage.objects to authenticated;`);
await db.exec(
  readFileSync(
    new URL(
      "../supabase/migrations/202612270001_tokyo_wishes.sql",
      import.meta.url,
    ),
    "utf8",
  ),
);
const put = `insert into public.tokyo_wishes(id,details) values ('ramen','{"name":"test"}')`;
await db.exec("set role anon");
await assert.rejects(db.exec(put));
await assert.rejects(db.exec("select * from public.tokyo_wishes"));
await db.exec(
  `reset role;set role authenticated;set test.uid='${a}';${put};insert into storage.objects values ('${a}/photo.jpg','tokyo-wishes');`,
);
assert.equal(
  (await db.query("select * from public.tokyo_wishes")).rows.length,
  1,
);
await db.exec(`set test.uid='${b}'`);
assert.equal(
  (await db.query("select * from public.tokyo_wishes")).rows.length,
  0,
);
assert.equal((await db.query("select * from storage.objects")).rows.length, 0);
assert.equal(
  (await db.query("delete from public.tokyo_wishes returning *")).rows.length,
  0,
);
await assert.rejects(
  db.exec(`insert into storage.objects values ('${a}/bad.jpg','tokyo-wishes')`),
);
await assert.rejects(
  db.exec(
    `insert into public.tokyo_wishes(user_id,id,details) values ('${a}','bad','{"name":"bad"}')`,
  ),
);
await db.exec(put);
await db.exec(
  `update public.tokyo_wishes set details='{"name":"edit"}',revision=gen_random_uuid();`,
);
await assert.rejects(
  db.exec(`update public.tokyo_wishes set photo_path='${a}/${a}.jpg'`),
);
await db.exec(`set test.uid='${a}'`);
assert.equal(
  (await db.query("select details from public.tokyo_wishes")).rows[0].details
    .name,
  "test",
);
console.log("Passed private records and photo RLS checks");
await db.close();

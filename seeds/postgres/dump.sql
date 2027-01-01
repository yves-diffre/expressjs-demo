BEGIN;

TRUNCATE TABLE
  "users",
  "articles"
RESTART IDENTITY CASCADE;

INSERT INTO
  "users" (
    "id",
    "email",
    "name",
    "password",
    "slug"
  )
VALUES
  (
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    'test@example.com',
    'Test',
    '$argon2id$v=19$m=65536,t=3,p=4$F8OW5xNgCK7P5icVrR2nWg$FcYXP563Ns9s/ZyRDIbmNZnIr0iPAXY5cMw6ULJ0YCU',
    'test'
  )
ON CONFLICT ("id") DO UPDATE
SET
  "email" = EXCLUDED."email",
  "name" = EXCLUDED."name",
  "password" = EXCLUDED."password",
  "slug" = EXCLUDED."slug";

INSERT INTO
  "articles" (
    "id",
    "authorId",
    "dateCreated",
    "dateModified",
    "datePublished",
    "description",
    "image",
    "name",
    "slug",
    "status",
    "text"
  )
VALUES
  (
    '4c25a12e-66ac-4086-8dfa-bccc18e198ba',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-01T20:36:00.593258Z',
    NULL,
    '2025-06-01T20:36:01.593258Z',
    'Lorem ipsum dolor.',
    'medias/articles/da2cb2df-44f5-40e9-bdd0-ac7f717c708e.jpg',
    'Dummy article',
    'dummy-article',
    'Published',
    'Lorem ipsum dolor sit amet consectetur.'
  ),
  (
    'bd5cd33f-69df-4cb7-94f8-06c410ad615f',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-02T20:36:00.593258Z',
    NULL,
    '2025-06-02T20:36:01.593258Z',
    'Lorem ipsum dolor.',
    'medias/articles/05041d7b-2381-4a4c-8005-f5d196eca5e0.jpg',
    'Dummy article',
    'dummy-article',
    'Published',
    'Lorem ipsum dolor sit amet consectetur.'
  ),
  (
    '9df4042c-70cc-47c0-a315-52afff8d44b9',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-03T20:36:00.593258Z',
    NULL,
    '2025-06-03T20:36:01.593258Z',
    'Lorem ipsum dolor.',
    'medias/articles/3e97bea5-af67-42f4-99fc-7476c97e0335.jpg',
    'Dummy article',
    'dummy-article',
    'Published',
    'Lorem ipsum dolor sit amet consectetur.'
  ),
  (
    'b0a4d2f9-ca67-4b58-8db8-8b64dbe4d857',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-04T20:36:00.593258Z',
    NULL,
    '2025-06-04T20:36:01.593258Z',
    'Lorem ipsum dolor.',
    'medias/articles/ef134447-11e8-4fdd-bb46-7e46fe203247.jpg',
    'Dummy article',
    'dummy-article',
    'Published',
    'Lorem ipsum dolor sit amet consectetur.'
  ),
  (
    'b251bd07-2343-4768-a57d-c344e4dad024',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-05T20:36:00.593258Z',
    NULL,
    '2025-06-05T20:36:01.593258Z',
    'Lorem ipsum dolor.',
    'medias/articles/c2db2af5-259c-43c4-978f-38ab9dbf43f9.jpg',
    'Dummy article',
    'dummy-article',
    'Published',
    'Lorem ipsum dolor sit amet consectetur.'
  ),
  (
    'a503e94a-bbbe-485b-a115-c7aeb96cf1f1',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-06T20:36:00.593258Z',
    NULL,
    '2025-06-06T20:36:01.593258Z',
    'Lorem ipsum dolor.',
    'medias/articles/119ff708-a44b-401a-84f3-1d47b0eb9296.jpg',
    'Dummy article',
    'dummy-article',
    'Published',
    'Lorem ipsum dolor sit amet consectetur.'
  ),
  (
    '09f09c7a-b215-4d5b-b2a2-deb7cad2019c',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-07T20:36:00.593258Z',
    NULL,
    '2025-06-07T20:36:01.593258Z',
    'Lorem ipsum dolor.',
    'medias/articles/dfc2acf0-dcbc-4438-a206-d9d70c5d217b.jpg',
    'Dummy article',
    'dummy-article',
    'Published',
    'Lorem ipsum dolor sit amet consectetur.'
  ),
  (
    'a0f18bb2-78b7-4393-a13d-9b0fcf7405a4',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-08T20:36:00.593258Z',
    NULL,
    '2025-06-08T20:36:01.593258Z',
    'Lorem ipsum dolor.',
    'medias/articles/7828be63-b76f-4fc3-b599-2c033603e4b4.jpg',
    'Dummy article',
    'dummy-article',
    'Published',
    'Lorem ipsum dolor sit amet consectetur.'
  ),
  (
    '1c4cd9c1-eb65-4827-8ae3-3129614735bb',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-09T20:36:00.593258Z',
    NULL,
    '2025-06-09T20:36:01.593258Z',
    'Lorem ipsum dolor.',
    'medias/articles/92dd227c-347f-4e75-9d88-89f3cab60090.jpg',
    'Dummy article',
    'dummy-article',
    'Published',
    'Lorem ipsum dolor sit amet consectetur.'
  ),
  (
    '27afce87-ac12-46e2-9547-9c1440cb138f',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-10T20:36:00.593258Z',
    NULL,
    '2025-06-10T20:36:01.593258Z',
    'Lorem ipsum dolor.',
    'medias/articles/0d578bd8-2844-41af-a0dc-783a4a0f656d.jpg',
    'Dummy article',
    'dummy-article',
    'Published',
    'Lorem ipsum dolor sit amet consectetur.'
  ),
  (
    '6098d5f2-1cfc-444a-99a6-355b3c905a32',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-11T20:36:00.593258Z',
    '2025-06-11T20:36:02.593258Z',
    '2025-06-11T20:36:01.593258Z',
    'Lorem ipsum dolor.',
    'medias/articles/98d1fa33-b7ee-48f8-9dfb-8c4c44013c26.jpg',
    'Published article',
    'published-article',
    'Published',
    'Lorem ipsum dolor sit amet consectetur.'
  ),
  (
    'cc08f6ea-cf8d-4302-91b0-405c9f402096',
    'ef1bc7b4-1317-43ac-a87e-0c8cc6b3d2be',
    '2025-06-12T20:36:00.593258Z',
    NULL,
    NULL,
    'Lorem ipsum dolor.',
    'medias/articles/eea428af-1f6d-4c39-9790-ccd8aba2ea71.jpg',
    'Draft article',
    'draft-article',
    'Draft',
    'Lorem ipsum dolor sit amet consectetur.'
  )
ON CONFLICT ("id") DO UPDATE
SET
  "authorId" = EXCLUDED."authorId",
  "dateModified" = EXCLUDED."dateModified",
  "datePublished" = EXCLUDED."datePublished",
  "description" = EXCLUDED."description",
  "image" = EXCLUDED."image",
  "name" = EXCLUDED."name",
  "slug" = EXCLUDED."slug",
  "status" = EXCLUDED."status",
  "text" = EXCLUDED."text";

COMMIT;

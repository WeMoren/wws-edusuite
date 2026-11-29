BEGIN;

ALTER TABLE schools
ADD COLUMN IF NOT EXISTS platform_is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS platform_is_test BOOLEAN NOT NULL DEFAULT FALSE;

COMMENT ON COLUMN schools.platform_is_hidden IS
'Controls visibility in the platform developer control panel only. Does not affect school access or operations.';

COMMENT ON COLUMN schools.platform_is_test IS
'Identifies test tenants in the platform developer control panel only.';

DO $$
DECLARE
    matched_count INTEGER;
BEGIN
    SELECT COUNT(*)
    INTO matched_count
    FROM schools s
    JOIN (
        VALUES
            ('99d0897c-4a01-4f83-b5c7-f3ee9abb3c7c'::UUID, 'Future Stars Acadamy', 'futurestars@gmail.com'),
            ('ec4a91b4-0bcb-4464-9342-e4f330ed043f'::UUID, 'WWS Trial Test School 20261011', 'wws-trial-test-20261011@example.com'),
            ('8c77745c-794b-4882-87d7-77cd768974da'::UUID, 'Test School Acadamy', 'wemoren@gmail.com'),
            ('bb182c77-9fb0-4bfb-844d-e4587fa67002'::UUID, 'WWS Multi Role Test 2026', 'wws-multirole-2026@example.com'),
            ('b57f0623-c543-4867-bd90-bc26a2b35c7f'::UUID, 'Merilebon Academy', 'merilebon@gmail.com'),
            ('d21fff4f-2836-471f-a5e8-68cdad4d7f69'::UUID, 'WWS Frontend Registration Test School', 'frontend-registration-test@wws-edusuite.test'),
            ('f32cb778-3173-4c09-adbe-4464abb3bd4b'::UUID, 'WWS Registration Flow Test School', 'registration-flow-test@wws-edusuite.test'),
            ('0b455ab6-bd6f-46f1-9c43-08e81b246367'::UUID, 'WWS Results Test School', 'results@wwstestschool.com'),
            ('2ac01425-8c12-4b52-a7e9-3618ecc5b2ab'::UUID, 'WWS Defaults Test School', 'defaults@wwstestschool.com'),
            ('889d588c-33de-415b-93c5-32ff77349435'::UUID, 'WWS Registration Test School', 'registration@wwstestschool.com'),
            ('43006423-60ee-4337-b9c5-db1b6d2ebdc0'::UUID, 'WWS Second Test School', 'second@wwstestschool.com'),
            ('5552a7a1-f08d-4dc9-b442-024e34940a8c'::UUID, 'Admin Test School', 'admin@testschool.com')
    ) AS expected(id, name, email)
        ON s.id = expected.id
       AND s.name = expected.name
       AND s.email = expected.email;

    IF matched_count <> 12 THEN
        RAISE EXCEPTION
            'Migration 074 stopped safely: expected to match all 12 verified schools, but matched %.',
            matched_count;
    END IF;
END $$;

UPDATE schools
SET
    platform_is_hidden = CASE
        WHEN id IN (
            '99d0897c-4a01-4f83-b5c7-f3ee9abb3c7c',
            'bb182c77-9fb0-4bfb-844d-e4587fa67002',
            'b57f0623-c543-4867-bd90-bc26a2b35c7f',
            'd21fff4f-2836-471f-a5e8-68cdad4d7f69',
            'f32cb778-3173-4c09-adbe-4464abb3bd4b',
            '2ac01425-8c12-4b52-a7e9-3618ecc5b2ab',
            '889d588c-33de-415b-93c5-32ff77349435',
            '43006423-60ee-4337-b9c5-db1b6d2ebdc0',
            '5552a7a1-f08d-4dc9-b442-024e34940a8c'
        ) THEN TRUE
        ELSE FALSE
    END,
    platform_is_test = CASE
        WHEN id IN (
            'ec4a91b4-0bcb-4464-9342-e4f330ed043f',
            '8c77745c-794b-4882-87d7-77cd768974da',
            '0b455ab6-bd6f-46f1-9c43-08e81b246367'
        ) THEN TRUE
        ELSE FALSE
    END
WHERE id IN (
    '99d0897c-4a01-4f83-b5c7-f3ee9abb3c7c',
    'ec4a91b4-0bcb-4464-9342-e4f330ed043f',
    '8c77745c-794b-4882-87d7-77cd768974da',
    'bb182c77-9fb0-4bfb-844d-e4587fa67002',
    'b57f0623-c543-4867-bd90-bc26a2b35c7f',
    'd21fff4f-2836-471f-a5e8-68cdad4d7f69',
    'f32cb778-3173-4c09-adbe-4464abb3bd4b',
    '0b455ab6-bd6f-46f1-9c43-08e81b246367',
    '2ac01425-8c12-4b52-a7e9-3618ecc5b2ab',
    '889d588c-33de-415b-93c5-32ff77349435',
    '43006423-60ee-4337-b9c5-db1b6d2ebdc0',
    '5552a7a1-f08d-4dc9-b442-024e34940a8c'
);

COMMIT;

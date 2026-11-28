-- More book types: family album, wedding & honeymoon, pilgrimage, kids' diary, year of travel, wall calendar.
ALTER TABLE books DROP CONSTRAINT books_type_ck;
ALTER TABLE books ADD CONSTRAINT books_type_ck CHECK (book_type IN
    ('classic', 'journal', 'atlas', 'mini', 'family', 'wedding', 'pilgrimage', 'kids', 'year', 'calendar', 'custom'));

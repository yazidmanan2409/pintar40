# Preparation runs of the E journeys (main b6a7f2a90)

No verdict: these are not runs on the final candidate. One folder per journey, one record per width; the scripts are `audit/perjalanan/e01.mjs`, `e18.mjs`.

| Journey | What ran, 1280 and 390, Indonesian | Seen on the way, to look at again in the final run |
|---|---|---|
| E01 | Founding statement of `found-school.yml` on the local stack, first admin made and appointed in the app, activation by emailed code, the setup list read against the database: every step as expected | The founding is refused in a database in development posture; the local stack is put in production posture first (fixture, as the CI journey does) |
| E02 | School admin records a teacher and a pupil; teacher by emailed code, pupil by class card; wizard, the tour read to its end, each on their own home: every step as expected | A card sign-in is not asked «Komputer siapa ini?». On the teacher's home, row parts run together (sweep row A10). After the tour, the message sits mostly off the left edge of the teacher's screen (`../celah-tip/`) |
| E18 | Teacher reports from the class page with a picture; school admin moves it to Ditangani, Admin platform to Selesai; the teacher reads each in «Laporan saya»; another school's admin and teacher get neither report nor picture; a card pupil gets no form: every step as expected | The admin's view heads another person's answers «Apa yang Anda lakukan?» and «Apa yang Anda harapkan terjadi?»; it shows the page as a raw address with an identifier, where the reporter reads «Mengajar» |

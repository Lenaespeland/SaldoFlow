-- SaldoFlow: aggregerte spørringer
-- Eksempelverdier: bruker_id = 1, måned = oktober 2026

-- 1. Inntekter og utgifter for måneden
SELECT
  COALESCE(SUM(t.belop) FILTER (WHERE t.type = 'INNTEKT'), 0) AS inntekter,
  COALESCE(SUM(t.belop) FILTER (WHERE t.type = 'UTGIFT'), 0)  AS utgifter
FROM transaksjon t
JOIN konto k ON k.konto_id = t.konto_id
WHERE k.bruker_id = 1
  AND t.dato >= DATE '2026-10-01'
  AND t.dato <  DATE '2026-11-01';

-- 2. Forbruk per kategori
SELECT kat.navn AS kategori, SUM(t.belop) AS sum_utgift
FROM transaksjon t
JOIN konto ko     ON ko.konto_id = t.konto_id
JOIN kategori kat ON kat.kategori_id = t.kategori_id
WHERE ko.bruker_id = 1
  AND t.type = 'UTGIFT'
  AND t.dato >= DATE '2026-10-01'
  AND t.dato <  DATE '2026-11-01'
GROUP BY kat.navn
ORDER BY sum_utgift DESC;

-- 3. Brukt budsjett per kategori
SELECT kat.navn AS kategori,
       b.belopsgrense,
       COALESCE(SUM(t.belop), 0) AS brukt,
       ROUND(COALESCE(SUM(t.belop), 0) / b.belopsgrense * 100, 1) AS prosent_brukt
FROM budsjett b
JOIN kategori kat ON kat.kategori_id = b.kategori_id
LEFT JOIN konto ko ON ko.bruker_id = b.bruker_id
LEFT JOIN transaksjon t
       ON t.konto_id = ko.konto_id
      AND t.kategori_id = b.kategori_id
      AND t.type = 'UTGIFT'
      AND t.dato >= date_trunc('month', b.maaned)
      AND t.dato <  date_trunc('month', b.maaned) + INTERVAL '1 month'
WHERE b.bruker_id = 1
  AND date_trunc('month', b.maaned) = DATE '2026-10-01'
GROUP BY kat.navn, b.belopsgrense
ORDER BY prosent_brukt DESC;

-- 4. Fremdrift mot sparemål
SELECT navn, naavaerende_belop, maalbelop,
       ROUND(naavaerende_belop / NULLIF(maalbelop, 0) * 100, 1) AS prosent
FROM sparemaal
WHERE bruker_id = 1
ORDER BY maal_id;

-- 5. Tilgjengelig saldo (sum av alle kontoer)
SELECT SUM(saldo) AS tilgjengelig
FROM konto
WHERE bruker_id = 1;

-- 6. Oversikt over kontoer og saldo for en bruker
SELECT konto_id, kontonavn, kontotype, saldo
FROM konto
WHERE bruker_id = 1
ORDER BY konto_id;
# Paletheia Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Paletheia V1 sesuai PRD v0.3 di `apps/paletheia/`, branch `paletheia`.

**Architecture:** SvelteKit statis satu halaman alat per bahasa (`/id/`, `/en/`).
Mesin warna murni TypeScript di `src/lib/` dengan unit test; UI satu komponen
alat; state palet berversi di fragment URL; ekspor DTCG JSON sumber utama,
CSS/Tailwind/SVG/PNG turunan dari state yang sama. Tanpa server, tanpa akun,
ekstraksi gambar lokal.

**Tech Stack:** SvelteKit 3, Svelte 5, TypeScript 6 strict, Vite 8,
adapter-static, Vitest, Manrope + JetBrains Mono self-hosted, Lucide.

**Spec:** `docs/00-index-prd.md`, `docs/01-paletheia-prd.md`

## Global Constraints

- Hanya Paletheia di branch ini; produk lain tidak disentuh.
- 3–8 warna, bawaan 5, palet awal kurasi tetap, alat langsung terbuka.
- Tujuh harmoni, kunci warna, acak terkendali + urungkan.
- Skala 50–950 (11 tingkat), kontras WCAG, 4 simulasi penglihatan warna.
- Ekstraksi gambar lokal, impor HEX/DTCG/CSS dengan pratinjau.
- Ekspor DTCG JSON, CSS variables, Tailwind v4, SVG, PNG; salin HEX/RGB/HSL/OKLCH.
- ID/EN, terang/gelap, keyboard, 360/390/768/desktop.
- AGPL-3.0; hasil pengguna bebas komersial; analitik agregat tanpa cookie, hormati DNT.

## Review Focus

- State URL rusak/asing: buka palet awal + pesan, jangan gagal muat.
- Nama token duplikat/tidak valid: ekspor diblokir dengan penjelasan.
- Warna terkunci: tidak berubah oleh acak/harmoni/basis; hapus minta konfirmasi.
- OKLCH di luar gamut sRGB: dipetakan dan ditandai.
- Gambar besar/rusak: pesan jelas, palet saat ini tidak hilang, UI tidak membeku.

---

### Task 1: Scaffold monorepo + apps/paletheia
### Task 2: Mesin warna + tes (konversi, harmoni, skala, kontras, CVD)
### Task 3: State URL + ekspor/impor + tes
### Task 4: UI alat ID/EN terang/gelap
### Task 5: Ekstraksi gambar lokal
### Task 6: Gerbang kualitas + Pengecekan menyeluruh + push

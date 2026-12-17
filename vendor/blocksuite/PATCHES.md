# ThinkBoard Patches on `vendor/blocksuite`

> Extracted cleanly from `toeverything/AFFiNE` tag `v0.27.4` (`b4c8548c09da21b2898443559a5b846f0ccf5dd8`, MIT License).
> Kept 51 standalone packages (pruned 22 unused packages including `database`, `data-view`, `table`, `code`, `latex`, `inline-latex`, `inline-comment`, `keyboard-toolbar`, `docs`, `playground`, `integration-test`).
> All source modifications are marked with `// [thinkboard]`.

| File | Change | Reason |
|---|---|---|
| `affine/blocks/root/src/configs/toolbar.ts` + `package.json` | Removed `turnIntoDatabase` and `inline-latex` toolbar actions | Prune `database`, `data-view`, `inline-latex` (`katex`/`shiki`) |
| `affine/widgets/toolbar/src/toolbar.ts` + `package.json` | Removed `DatabaseSelection` / `TableSelection` checks | Prune `database`, `table` |
| `affine/foundation/src/effects.ts` + `package.json` | Removed `dataViewEffects()` | Prune `data-view` (1 MB source) |
| `affine/inlines/preset/src/default-inline-manager.ts`, `markdown.ts` + `package.json` | Removed `CommentInlineSpecExtension`, `LatexInlineSpecExtension`, `LatexExtension` | Prune `inline-comment`, `inline-latex` (`katex`/`shiki`) |
| `affine/shared/src/consts/index.ts` | Cleared `DEFAULT_IMAGE_PROXY_ENDPOINT` and `DEFAULT_LINK_PREVIEW_ENDPOINT` | Remove external `affine-worker` endpoints |
| `affine/shared/src/adapters/middlewares/proxy.ts` | Passthrough `imageUrl` when `imageProxyURL` is empty | Avoid broken `?url=...` relative URLs without a proxy |
| `affine/shared/src/services/link-preview-service/link-preview-service.ts` | Local hostname/path fallback when `endpoint` is empty | Prevent failed network fetches on static deployments |
| `affine/shared/src/services/font-loader/config.ts` | Cleared remote font CDN arrays | Remove external font CDN requests (`cdn.affine.pro` / `fonts.cdnfonts.com`) |
| `affine/shared/src/adapters/pdf/pdf.ts` | Cleared `pdfMake.fonts` remote URLs | Remove external `cdn.affine.pro` URLs |
| `affine/blocks/embed/src/embed-iframe-block/configs/providers/generic.ts` | Cleared `AFFINE_DOMAINS` | Remove AFFiNE cloud domain references |
| `affine/widgets/linked-doc/src/import-doc/import-doc.ts` | Removed Discord redirect link | Remove external `affine.pro` link |

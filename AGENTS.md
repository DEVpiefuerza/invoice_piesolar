<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep document type in invoice metadata and normalize loaded metadata so older blueprints remain invoices.
- Model solar wire paths per array and derive pathway line items from its editable distance and rate so mixed arrays remain independently priced.
- Merge loaded battery blueprint fields over initial battery defaults so newly added options remain off for older files.
- Merge loaded electrical blueprint fields over initial electrical defaults so options added later stay off for older files.
- Keep battery per-kWh tier rates editable per project, defaulting to the published scale, and normalize loaded battery blueprints so older files fall back to that scale.

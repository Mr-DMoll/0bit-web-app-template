# Secrets: getting the team `.env` (SOPS + age)

The shared **development** settings live in the repo as an encrypted file,
`.env.enc`. Only people whose key is listed in `.sops.yaml` can decrypt it.
Nobody sends `.env` files over WhatsApp, email or chat.

> **Production secrets are never in this file.** They live only in Railway and
> Vercel (service settings) and GitHub (production environment secrets). If you need
> to change production, ask the repo owner.

Commands below are for **PowerShell on Windows**. Mac/Linux notes at the end.

## 0. Turning this on for a new project (owner, once)

A new project from the template has no `.env.enc` yet. The `.gitattributes`
and `.gitleaks.toml` rules for it are already in place. To start sharing:

1. Make your own key (section 1 below).
2. Create `.sops.yaml` in the repo root with your public key:
   ```yaml
   creation_rules:
     - path_regex: \.env(\.enc)?$
       # Owner
       age: age1...your-public-key...
   ```
3. Encrypt your development `.env` (section 3), commit `.sops.yaml` and
   `.env.enc`, then add teammates as they send you their keys (section 4).

Put only **development** values in it. Per-machine values such as the local
`DATABASE_URL` should be a placeholder with a note.

## 1. One-time: make your key (each teammate, once per computer)

1. Install the tools. Use the `SecretsOPerationS.SOPS` package, not the old `Mozilla.SOPS` one:
   ```powershell
   winget install FiloSottile.age
   ```
   ```powershell
   winget install SecretsOPerationS.SOPS
   ```
2. **Close the terminal and open a new window**, or Windows won't find the new commands.
3. Create your key:
   ```powershell
   New-Item -ItemType Directory -Force "$env:USERPROFILE\.config\sops\age" | Out-Null
   ```
   ```powershell
   age-keygen -o "$env:USERPROFILE\.config\sops\age\keys.txt"
   ```
   It prints a line `Public key: age1...`. **That public key is safe to share.**
   `keys.txt` itself is your private key: never share it or commit it.
4. Tell SOPS where your key is (Windows needs this):
   ```powershell
   [Environment]::SetEnvironmentVariable("SOPS_AGE_KEY_FILE", "$env:USERPROFILE\.config\sops\age\keys.txt", "User")
   ```
   Then open a **new** terminal window again.
5. Send your **public key** (`age1...`) to the repo owner. Lost it? Print it again:
   ```powershell
   age-keygen -y "$env:USERPROFILE\.config\sops\age\keys.txt"
   ```
6. **Back up `keys.txt`** (password manager or encrypted drive). Lose it and
   you need a new key added by the owner.

## 2. Get the `.env` (after the owner has added your key)

From the repo root:

```powershell
git pull
```
```powershell
sops --input-type dotenv --output-type dotenv -d .env.enc | Out-File -Encoding ascii .env
```

Then set the **PER MACHINE** lines for your computer (they are marked in
the file), mainly the local database URL that `npx prisma dev` prints (see
[../SETUP.md](../SETUP.md)). Do not re-encrypt your per-machine changes.

`.env` is ignored by git; it never gets committed.

## 3. When a shared value changes (owner, or anyone with a key)

Edit `.env`, then re-encrypt and commit. Use the Git Bash terminal for this
step (the line-ending cleanup needs it):

```bash
tr -d '\r' < .env > /tmp/team.env
sops --input-type dotenv --output-type dotenv --filename-override .env -e /tmp/team.env > .env.enc
rm /tmp/team.env
git add .env.enc && git commit -m "Update shared dev settings"
```

Only commit **shared** values. Your per-machine values (database URL) stay local.
Then tell the team to pull and decrypt again.

## 4. Adding or removing a teammate (owner)

1. Add their public key to `.sops.yaml`, comma-separated, with their name as a comment:
   ```yaml
   creation_rules:
     - path_regex: \.env(\.enc)?$
       # Owner, Teammate
       age: age1agm0...,age1xyz...
   ```
2. Re-encrypt for the new list of keys:
   ```powershell
   sops updatekeys --input-type dotenv -y .env.enc
   ```
3. Commit `.sops.yaml` and `.env.enc`, and push.

**Removing someone:** delete their key, run `updatekeys`, commit, then
**rotate** every secret they could read (new Google client secret, new Resend
key, new `AUTH_SECRET`). Git history still holds the old encrypted copies,
which their old key can open.

## 5. Troubleshooting

| Message | Fix |
|---|---|
| `sops` / `age-keygen` is not recognized | Open a brand-new terminal window after installing |
| `no identity matched any of the recipients` | `SOPS_AGE_KEY_FILE` isn't set (step 1.4), or the owner hasn't added your key yet |
| `invalid dotenv input line` when encrypting | Windows line endings: use the `tr -d '\r'` step in section 3 |
| `no matching creation rules found` | Run commands from the repo root; `.sops.yaml` must match `.env` and `.env.enc` |
| Decryption fails after a fresh clone | `.gitattributes` keeps `.env.enc` byte-exact; check nobody committed it with changed line endings |

**Mac/Linux:** `brew install sops age` (or your package manager). Keys go
in `~/.config/sops/age/keys.txt` (found automatically, no environment
variable needed). Decrypt with
`sops --input-type dotenv --output-type dotenv -d .env.enc > .env`.

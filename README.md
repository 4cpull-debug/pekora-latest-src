# Relux

Relux is a community revival project built from this codebase. This repository is a development fork; it is **not yet a complete, production-ready revival**.

## Current status

- Frontend: Next.js application in `frontend/`.
- Website/API: ASP.NET Core application in `Roblox/Roblox.Website/` targeting .NET 8.
- Supporting services: PostgreSQL, Redis, asset validation, rendering and game-server components.
- Local Windows launcher: `run.bat` starts the frontend and website API in separate terminal windows.
- Game launching and multiplayer hosting still require configuration, compatible client binaries, and additional integration/testing. Starting the launcher does not mean game servers are operational.

## Requirements

- Windows 10/11 (or a supported Linux environment)
- Node.js and npm
- .NET 8 SDK
- PostgreSQL (version supported by the project configuration)
- Redis
- Go, if you intend to run the asset-validation service
- Git

## First-time setup (Windows)

1. Clone the repository and open a terminal in its root folder.
2. Configure PostgreSQL and Redis. Create the database and credentials required by the website.
3. In `Roblox/Roblox.Website/`, copy `appsettings.example.json` to `appsettings.json` and `game-servers.example.json` to `game-servers.json`. Edit the database connection string, Redis address, local data directories, package asset IDs, and any integrations you plan to use. The example contains local-only placeholder secrets; replace them before exposing the site to a network. Never commit `appsettings.json` or production credentials.
4. Create the directories named under `Directories` in `appsettings.json` (including `Public/css/roblox`, `Public/js`, `Public/UnsecuredContent`, and `Public/img`) before starting the website. Ensure the asset, storage, thumbnail, and group-icon directories are writable by the website process.
5. In `frontend/`, run `run.bat`. On first launch it copies `config.example.json` to `config.json` and installs npm dependencies if needed.
6. Edit `frontend/config.json` to match your local website/API address and deployment configuration. The example uses localhost defaults; adjust ports if your API listens elsewhere. Keep `proxyEnabled` set to `true` for browser access so the Next.js same-origin proxy can forward the backend session cookie when the API runs on a different port.
7. In a separate terminal, start the website API:
   ```bat
   cd Roblox\Roblox.Website
   dotnet run
   ```
8. Once the database, Redis, website settings, and frontend API settings are correct, open the local frontend address printed by Next.js (normally `http://localhost:3000`).

The root `run.bat` starts both the frontend and website API. The API still needs its local settings and backing services configured first; the launcher cannot provision PostgreSQL/Redis or create credentials automatically.

## Build checks

Build the website solution with:

```bat
dotnet restore Roblox\Roblox.sln
dotnet build Roblox\Roblox.sln --configuration Release
```

Build the frontend with:

```bat
cd frontend
npm install
npm run build
```

These commands have not been executed in this development environment. A successful source commit is not the same as a successful build.

## Signup and accounts

The signup page currently relies on the existing application/invitation flow. This fork adds the requested girl/boy selection and stores it as the account gender. It does not bypass the existing signup eligibility checks.

## Important limitations

- No public production deployment or domain is configured.
- No Windows game-client installer/EXE has been built or signed.
- The game-server and rendering components are not confirmed operational.
- Avatar rendering and the supplied custom avatar/hair assets still need integration and testing.
- Do not expose local configuration files, credentials, signing keys, or session secrets.

## Windows launcher

A Windows desktop launcher project is available in `ReluxLauncher/`. The GitHub Actions workflow publishes a self-contained `ReluxLauncher.exe` as the `ReluxLauncher-windows-x64` workflow artifact when the workflow runs successfully.

1. Download and extract the repository.
2. Download the `ReluxLauncher-windows-x64` artifact from the repository's Actions run.
3. Run `ReluxLauncher.exe` and select the extracted Relux repository folder (the folder containing `run.bat`).
4. Select **Start RELUX**. The launcher starts the existing frontend/API startup script and opens the local frontend address.

The launcher is a startup helper, not a game client or installer. It does not install PostgreSQL/Redis, configure credentials, or make multiplayer game servers operational. Those services must be configured separately.

### Gender-specific signup avatar configuration

The signup flow accepts exactly **Girl** and **Boy**. To give each choice its own starting outfit, configure these optional numeric asset-ID lists in the website's configuration:

- `SignupGirlAssetIds`: catalog assets assigned to Girl accounts.
- `SignupBoyAssetIds`: catalog assets assigned to Boy accounts.
- `SignupGirlAvatarAssetIds`: assets passed to the avatar renderer for Girl accounts.
- `SignupBoyAvatarAssetIds`: assets passed to the avatar renderer for Boy accounts.

Add the four optional arrays to the website's `appsettings.json` (or the configuration provider used by your deployment), for example:

```json
{
  "SignupGirlAssetIds": [123456, 234567],
  "SignupBoyAssetIds": [345678, 456789],
  "SignupGirlAvatarAssetIds": [123456, 234567],
  "SignupBoyAvatarAssetIds": [345678, 456789]
}
```

Replace the `0` package IDs in the example configuration and any example numbers with real catalog asset IDs you are authorized to use. The first two lists assign owned starter items; the avatar lists are passed to the avatar renderer. If a gender-specific list is empty or omitted, the existing `SignupAssetIds` / `SignupAvatarAssetIds` list is used as a backwards-compatible fallback. No catalog IDs are bundled by default. Existing body colors are unchanged until Relux has confirmed body-color presets for each style.

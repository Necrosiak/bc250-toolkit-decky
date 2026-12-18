# BC250 Toolkit: manual install and building from source

[← Back to the README](../README.md)

## Manual installation:

```bash
git clone https://github.com/Necrosiak/bc250-toolkit-decky.git \
  ~/homebrew/plugins/BC250-Toolkit
sudo systemctl restart plugin_loader
```

## Automatic updates

Decky owns the plugin's top-level directory, so the built-in updater can rewrite existing files but cannot create new ones there. A release that adds a file at the top level has to be installed the normal way, with *Install plugin from URL*. The release notes say so whenever that is the case.

## Build from source

```bash
pnpm install
pnpm run build

# Deploy locally
sudo cp dist/index.js ~/homebrew/plugins/BC250-Toolkit/dist/
sudo cp main.py updater.py bios_uma.py games_db.json package.json ~/homebrew/plugins/BC250-Toolkit/
sudo systemctl restart plugin_loader
```

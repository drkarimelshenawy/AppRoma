#!/usr/bin/env python3
"""Publish only AppRoma's verified static latest-release storefront.
No APKs, repository releases, AppCore data, or Cloudflare project settings are changed.
Cloudflare token is supplied privately in the terminal and never printed.
"""
import argparse
import concurrent.futures
import getpass
import hashlib
import io
import json
import os
import pathlib
import re
import subprocess
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile

COMMIT = "10ebdf2ca25737e41f654e730b96fa9a3bc86bed"
PROJECT = "approma"
ACCOUNT = "ec32544909cda91060f2db1f027e2e61"
LIVE = "https://approma.pages.dev"
GH_API = "https://api.github.com/repos/drkarimelshenawy/CashTracker/releases?per_page=30"
GH_APK_ROOT = "https://github.com/drkarimelshenawy/CashTracker/releases/download/"
GH_ZIP = "https://codeload.github.com/drkarimelshenawy/AppRoma/zip/" + COMMIT
MANIFEST = [
  [
    "site/_headers",
    "d4a12a781627583ebd03f61ecc9d88fb89ca562e",
    197
  ],
  [
    "site/apps.js",
    "da9cae10e83604c932a3dcf519a7faaff07e0c2d",
    3641
  ],
  [
    "site/assets/approma.webp",
    "504f77d67503979ed487a0a57e6506f903cc95af",
    62746
  ],
  [
    "site/assets/cash.webp",
    "a042ac3accc02d2f3339a2c9069e65c5a1da25e2",
    9374
  ],
  [
    "site/assets/fonts/LICENSE.txt",
    "e9dbd010263dc0310e027d02e898786966995c5b",
    5208
  ],
  [
    "site/assets/fonts/NotoKufiArabic-Bold.woff2",
    "6004858415d2801f4a595e96494848069d17124b",
    47328
  ],
  [
    "site/assets/fonts/NotoSansArabic-Bold.woff2",
    "6b13187d5fc83d32794a32d3262900e3058fcaef",
    81128
  ],
  [
    "site/assets/fonts/NotoSansArabic-Regular.woff2",
    "d6089216dd672b23b6c2baaee5ed7f196edab6c0",
    78600
  ],
  [
    "site/assets/previews/cash/collection-thumb.webp",
    "569c85efdbb3ca64de7c87e75547011520875f69",
    27766
  ],
  [
    "site/assets/previews/cash/collection.webp",
    "ab8a52b4311ddf6b0cc20c81f86be11fc224ed1e",
    85994
  ],
  [
    "site/assets/previews/cash/customers-thumb.webp",
    "9143cc31703cde55337da9351b86c29700608b42",
    29420
  ],
  [
    "site/assets/previews/cash/customers.webp",
    "fda9999141996be988cad683f85c624bb9c1f2cb",
    89762
  ],
  [
    "site/assets/previews/cash/invoices-thumb.webp",
    "cecbd59c82bc40caf03cb200a50933142019af73",
    30224
  ],
  [
    "site/assets/previews/cash/invoices.webp",
    "21d03aab5361259f4f3dbe6d398f9d1ab2fe6a1a",
    93974
  ],
  [
    "site/assets/previews/cash/overview-thumb.webp",
    "f9f5a7c21572a62c71342e1277f79481cd805479",
    35828
  ],
  [
    "site/assets/previews/cash/overview.webp",
    "bf41a9a40579fd0fc57720161c887e576d98bd0f",
    113546
  ],
  [
    "site/assets/previews/cash/pdf-thumb.webp",
    "d4ebbbd6e6f4d7bd2ce9063900921767fc1d73ee",
    34126
  ],
  [
    "site/assets/previews/cash/pdf.webp",
    "2170d306ed6827e6c20ffe959abcf2fc75334795",
    117342
  ],
  [
    "site/assets/previews/cash/reports-thumb.webp",
    "ffd1c021ca32a2ce85e3d03f721499f166931d44",
    32460
  ],
  [
    "site/assets/previews/cash/reports.webp",
    "09f6691cb94d1a01f7a1ad1cbccca649637ec6f8",
    99122
  ],
  [
    "site/assets/previews/cash/statements-thumb.webp",
    "5a79a99a27b02a7bc329d1eb1961deed2abeb958",
    32604
  ],
  [
    "site/assets/previews/cash/statements.webp",
    "36e16548d7cac60dbc73ae01dd9949964f5fa540",
    100346
  ],
  [
    "site/assets/tabloh.png",
    "e662e34106c9e5d1b052688465b3538d33904f99",
    30822
  ],
  [
    "site/github-releases.js",
    "d3a000d12feb8c7d1dac4f774799c5b422264f6a",
    2316
  ],
  [
    "site/index.html",
    "370a6276e71d4cf06f563e5aa3e05eb390ea84c2",
    2631
  ],
  [
    "site/main.js",
    "f4a2d618fc6b4b0591f89e0955a193cd871a95a5",
    24359
  ],
  [
    "site/style.css",
    "f22134fb20e972a3e6e51685e9ce76815db43d32",
    26955
  ]
]

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def read_url(url, headers=None, secret=False):
    req = urllib.request.Request(url, headers={"User-Agent":"AppRoma-verified-deployer/1", **(headers or {})})
    opener = urllib.request.build_opener(NoRedirect()) if secret else urllib.request.build_opener()
    with opener.open(req, timeout=45) as response:
        if response.status != 200:
            raise RuntimeError("Unexpected HTTP status " + str(response.status))
        return response.read()

def git_hash(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def require(condition, message):
    if not condition:
        raise RuntimeError(message)

def latest_release():
    rows = json.loads(read_url(GH_API, {"Accept":"application/vnd.github+json","Cache-Control":"no-cache"}))
    require(isinstance(rows, list), "Unexpected release response.")
    valid = []
    for r in rows:
        m = re.fullmatch(r"v(\d+\.\d+\.\d+)", str(r.get("tag_name", "")))
        if not m or r.get("draft") or r.get("prerelease") or not r.get("published_at"):
            continue
        version = m.group(1)
        name = "CashTracker-" + version + ".apk"
        url = GH_APK_ROOT + r["tag_name"] + "/" + name
        for asset in r.get("assets", []):
            if asset.get("name") == name and asset.get("state") == "uploaded" and asset.get("browser_download_url") == url and isinstance(asset.get("size"), int) and asset["size"] > 0:
                valid.append((tuple(map(int, version.split("."))), version, url, asset["size"]))
                break
    require(bool(valid), "No confirmed stable APK release found.")
    return max(valid, key=lambda item: item[0])

def checked_site(work):
    archive = read_url(GH_ZIP)
    require(len(archive) < 25_000_000, "Unexpected source archive size.")
    prefix = "AppRoma-" + COMMIT + "/"
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        selected = {n[len(prefix):]: n for n in z.namelist() if n.startswith(prefix+"site/") and not n.endswith("/")}
        require(set(selected) == {r[0] for r in MANIFEST}, "Pinned archive site paths do not match manifest.")
        for name, expected, size in MANIFEST:
            data = z.read(selected[name])
            require(len(data) == size and git_hash(data) == expected, "Pinned source mismatch: " + name)
            path = work / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        testname = "tests/releases.test.cjs"
        test = z.read(prefix + testname)
        (work / "tests").mkdir(exist_ok=True)
        (work / testname).write_bytes(test)
    print("Verified", len(MANIFEST), "pinned site assets; gallery, existing app records and CSS preserved.", flush=True)
    subprocess.run(["node", "--check", "site/main.js"],cwd=work,check=True)
    subprocess.run(["node", "--check", "site/github-releases.js"],cwd=work,check=True)
    subprocess.run(["node", "--test", "tests/releases.test.cjs"],cwd=work,check=True)

def project_info(token):
    uri = "https://api.cloudflare.com/client/v4/accounts/" + ACCOUNT + "/pages/projects/" + PROJECT
    result = json.loads(read_url(uri, {"Authorization":"Bearer " + token}, secret=True))
    require(result.get("success") is True, "Cloudflare project lookup rejected.")
    p = result.get("result", {})
    require(p.get("name") == PROJECT and p.get("production_branch") == "main", "Unexpected existing Pages project or branch. No deployment.")
    require(p.get("subdomain",PROJECT+".pages.dev") == PROJECT+".pages.dev", "Unexpected Pages public hostname. No deployment.")
    return p

def verify_public():
    def verify(record):
        name, expected, size = record
        path = "/" if name == "site/index.html" else "/" + urllib.parse.quote(name[len("site/"):],safe="/")
        for attempt in range(1,4):
            try:
                data = read_url(LIVE + path + "?revision=" + COMMIT + "&attempt=" + str(attempt), {"Cache-Control":"no-cache"})
                if len(data) == size and git_hash(data) == expected:
                    return name
            except (urllib.error.URLError, TimeoutError):
                pass
            time.sleep(2)
        return None
    files = [r for r in MANIFEST if r[0] != "site/_headers"]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        matches = list(pool.map(verify,files))
    failed = [r[0] for r,m in zip(files,matches) if m is None]
    require(not failed, "Deployment was submitted, but live file verification failed: " + ", ".join(failed))
    print("SUCCESS: Verified all", len(files), "public files byte-for-byte at", LIVE, flush=True)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--expected-version", required=True, help="New official CashTracker version, e.g. 1.0.10")
    ap.add_argument("--deploy", action="store_true", help="Publish only after preflight checks")
    args = ap.parse_args()
    require(re.fullmatch(r"\d+\.\d+\.\d+",args.expected_version) is not None, "Enter a version like 1.0.10.")
    release = latest_release()
    require(release[1] == args.expected_version, "Expected v" + args.expected_version + "; official latest confirmed APK is v" + release[1] + ". Stopping before deployment.")
    print("Verified official latest CashTracker v" + release[1] + ":", release[2], release[3], "bytes",flush=True)
    with tempfile.TemporaryDirectory(prefix="approma-latest-") as td:
        work = pathlib.Path(td)
        checked_site(work)
        if not args.deploy:
            print("PRECHECK ONLY: no Cloudflare changes made.")
            return
        existing = os.environ.get("CLOUDFLARE_ACCOUNT_ID")
        require(not existing or existing == ACCOUNT, "Different Cloudflare account is selected. No deployment.")
        # Install pinned Wrangler without making any Cloudflare credentials available to npm install.
        install_env = os.environ.copy()
        install_env.pop("CLOUDFLARE_API_TOKEN", None)
        install_env.pop("CLOUDFLARE_API_KEY", None)
        install_env.pop("CLOUDFLARE_EMAIL", None)
        install_env["WRANGLER_SEND_METRICS"] = "false"
        subprocess.run(["npm","install","--no-save","--no-package-lock","wrangler@4.177.0"],cwd=work,env=install_env,check=True)
        wrangler = work / "node_modules" / ".bin" / "wrangler"
        require(wrangler.is_file(), "Pinned Wrangler CLI was not installed.")
        token = os.environ.get("CLOUDFLARE_API_TOKEN") or getpass.getpass("Cloudflare Pages Edit API token (hidden, never send in chat): ").strip()
        require(bool(token), "A Cloudflare Pages Edit API token is required.")
        info = project_info(token)
        old = info.get("canonical_deployment") or {}
        print("Confirmed existing Pages project approma / production main; previous deployment:",old.get("id") or "(not listed)",flush=True)
        # Reconfirm release immediately before deploy; no stale fallback allowed.
        require(latest_release()[1] == args.expected_version, "Official latest version changed. No deployment.")
        env = os.environ.copy()
        env.update(CLOUDFLARE_API_TOKEN=token,CLOUDFLARE_ACCOUNT_ID=ACCOUNT,WRANGLER_SEND_METRICS="false",CI="1")
        subprocess.run([str(wrangler),"pages","deploy",str(work/"site"),"--project-name",PROJECT,"--branch","main","--commit-hash",COMMIT],cwd=work,env=env,check=True)
        info = project_info(token)
        print("Pages production deployment:", (info.get("canonical_deployment") or {}).get("id","(not listed)"),flush=True)
        verify_public()
        print("Latest official CashTracker v"+latest_release()[1]+"; previous GitHub Releases and deployments retained.",flush=True)

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("STOP:",str(exc))
        raise SystemExit(1)

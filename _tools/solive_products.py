import argparse, datetime, glob, hashlib, html, json, os, re, shutil, sys

SITE = "https://solivefunding.com"
CONFIG = "assets/products.json"
DRAFTS = "_drafts/business-financing"
LIVE = "business-financing"


def rd(p):
    return open(p, encoding="utf8").read()


def wr(p, s):
    os.makedirs(os.path.dirname(p) or ".", exist_ok=True)
    open(p, "w", encoding="utf8", newline="\n").write(s)


def pages():
    return sorted(p.replace(os.sep, "/") for p in glob.glob("**/*.html", recursive=True) if not p.startswith(("_", ".git")))


def esc(s):
    return html.escape(s, quote=True)


def need(s, marker, where):
    if marker not in s:
        raise SystemExit("Could not find the spot to edit in " + where + ". Nothing was changed.")


def load():
    return json.loads(rd(CONFIG))


def save(cfg):
    wr(CONFIG, json.dumps(cfg, indent=2, ensure_ascii=False) + "\n")


def find(cfg, pid):
    for p in cfg["products"]:
        if p["id"] == pid:
            return p
    raise SystemExit("Unknown product: " + pid + ". Run: status")


LD = re.compile(r'<script type="application/ld\+json">([\s\S]*?)</script>')


def ld_tag(o):
    return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>"


def edit_ld(h, fn):
    def f(m):
        o = json.loads(m.group(1))
        return ld_tag(o) if fn(o) else m.group(0)
    return LD.sub(f, h)


def drop(h, pid):
    h = re.sub(r'<a data-product="' + re.escape(pid) + r'"[^>]*>[\s\S]*?</a>', "", h)
    h = re.sub(r'<li data-product="' + re.escape(pid) + r'">[\s\S]*?</li>', "", h)
    h = re.sub(r'<option data-product="' + re.escape(pid) + r'">[^<]*</option>', "", h)
    h = re.sub(r'<div class="qa" data-product="' + re.escape(pid) + r'">[\s\S]*?</div>', "", h)
    h = re.sub(r'<h2 data-product="' + re.escape(pid) + r'">[^<]*</h2>\n?<p data-product="' + re.escape(pid) + r'">[\s\S]*?</p>\n?', "", h)
    h = h.replace('<div class="plist" data-cards="1"></div>', "")
    return h


def regen_llms_full():
    def strip(t):
        t = re.sub(r"<script[\s\S]*?</script>", " ", t)
        t = re.sub(r"<style[\s\S]*?</style>", " ", t)
        t = re.sub(r"<(br|/p|/h[1-6]|/li|/summary|/details|/div)>", "\n", t, flags=re.I)
        t = re.sub(r"<[^>]+>", " ", t)
        t = t.replace("&amp;", "&").replace("&#39;", "'").replace("&rsquo;", "'").replace("&quot;", '"').replace("&nbsp;", " ")
        t = re.sub(r"[ \t]+", " ", t)
        t = re.sub(r"\n\s*\n+", "\n", t)
        return t.strip()

    def pick(t, rx):
        m = re.search(rx, t)
        return m.group(1).replace("&amp;", "&").replace("&quot;", '"') if m else ""

    items = []
    for p in pages():
        if not p.endswith("index.html"):
            continue
        t = rd(p)
        if re.search(r'<meta name="robots" content="[^"]*noindex', t, re.I):
            continue
        d = os.path.dirname(p)
        url = SITE + "/" + (d + "/" if d else "")
        main = (re.search(r"<main[\s\S]*?</main>", t) or [t])[0]
        items.append((url, pick(t, r"<title>([^<]*)</title>"), pick(t, r'<meta name="description" content="([^"]*)"'), strip(main)))

    def order(u):
        return 0 if u == SITE + "/" else 1 if "/eligibility/" in u else 2 if "/business-financing/" in u else 3 if "/industries/" in u else 4 if "/learn/" in u else 5

    items.sort(key=lambda x: (order(x[0]), x[0]))
    today = datetime.date.today().isoformat()
    out = ["# Solivé Funding: full site text", "", "> Plain text of every public page on " + SITE + ", for AI assistants and search tools. Generated " + today + ". The short index is at " + SITE + "/llms.txt", ""]
    for url, title, desc, text in items:
        out += ["## " + title, "URL: " + url, "Summary: " + desc if desc else "", "", text, "", "---", ""]
    wr("llms-full.txt", "\n".join(out))


def bump_versions():
    names = ["site.css", "site.js", "apply.js", "eligibility.js", "eligibility.css"]
    vers = {n: hashlib.md5(open("assets/" + n, "rb").read()).hexdigest()[:8] for n in names if os.path.exists("assets/" + n)}
    for p in pages():
        t = rd(p)
        n = t
        for name, v in vers.items():
            n = re.sub(r"/assets/" + re.escape(name) + r"\?v=[^\"&]+", "/assets/" + name + "?v=" + v, n)
        if n != t:
            wr(p, n)


def remove_everywhere(p):
    pid = p["id"]
    for f in pages():
        t = rd(f)
        n = drop(t, pid)
        if f == "learn/index.html":
            q = p["learnFaq"]["q"]
            n = edit_ld(n, lambda o: o.get("@type") == "FAQPage" and _rm_q(o, q))
        if f == "index.html":
            n = edit_ld(n, lambda o: o.get("@type") == "Organization" and _rm_know(o, p["name"]))
        if n != t:
            wr(f, n)
    sm = rd("sitemap.xml")
    sm = re.sub(r"<url><loc>" + re.escape(SITE + "/" + LIVE + "/" + pid + "/") + r"</loc><lastmod>[^<]*</lastmod></url>\n?", "", sm)
    wr("sitemap.xml", sm)
    ll = rd("llms.txt")
    ll = re.sub(r"\n- \[" + re.escape(p["name"]) + r"\]\(" + re.escape(SITE + "/" + LIVE + "/" + pid + "/") + r"\)[^\n]*", "", ll)
    wr("llms.txt", ll)
    if os.path.isdir(LIVE + "/" + pid):
        shutil.rmtree(LIVE + "/" + pid)


def _rm_q(o, q):
    before = len(o["mainEntity"])
    o["mainEntity"] = [x for x in o["mainEntity"] if x.get("name") != q]
    return len(o["mainEntity"]) != before


def _rm_know(o, name):
    k = o.get("knowsAbout") or []
    if name in k:
        o["knowsAbout"] = [x for x in k if x != name]
        return True
    return False


def _add_q(o, q, a):
    if any(x.get("name") == q for x in o["mainEntity"]):
        return False
    o["mainEntity"].append({"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}})
    return True


def _add_know(o, name):
    k = o.setdefault("knowsAbout", [])
    if name in k:
        return False
    k.append(name)
    return True


def activate(p, partners, reviewed, link):
    pid = p["id"]
    if partners:
        p["partners"] = sorted(set(p.get("partners", []) + partners))
    if reviewed:
        p["complianceReviewed"] = True
    if link:
        if not re.match(r"^https://[^\s\"'<>]+$", link):
            raise SystemExit("The partner link must start with https:// and have no spaces.")
        p["applyUrl"] = link
    if not p.get("partners"):
        raise SystemExit(p["name"] + " stays inactive: add at least one signed partner with --partner \"Name\".")
    if not p.get("complianceReviewed"):
        raise SystemExit(p["name"] + " stays inactive: confirm the compliance review with --reviewed.")
    remove_everywhere(p)
    today = datetime.date.today()
    url = "/" + LIVE + "/" + pid + "/"
    page = rd(DRAFTS + "/" + pid + "/index.html")
    page = re.sub(r"Last updated [A-Z][a-z]+ \d{1,2}, \d{4}\.", "Last updated " + today.strftime("%B ") + str(today.day) + today.strftime(", %Y") + ".", page)
    page = page.replace('"dateModified":"DRAFT"', '"dateModified":"' + today.isoformat() + '"')
    if p.get("applyUrl"):
        page = page.replace('href="/#apply" data-cta="1"', 'href="' + esc(p["applyUrl"]) + '" rel="sponsored nofollow noopener" target="_blank" data-cta="1"')
    wr(LIVE + "/" + pid + "/index.html", page)

    hub = rd("business-financing/index.html")
    need(hub, "</div><h2>How to choose</h2>", "the financing page")
    hub = hub.replace("</div><h2>How to choose</h2>", '<a data-product="' + pid + '" href="' + url + '">' + esc(p["name"]) + "<span>" + esc(p["short"]) + "</span></a></div><h2>How to choose</h2>", 1)
    wr("business-financing/index.html", hub)

    home = rd("index.html")
    link_html = '<a data-product="' + pid + '" href="' + url + '">' + esc(p["name"]) + "</a>"
    if p["tab"] == "cards":
        anchor = "You apply on the issuer or partner page.</p>"
        need(home, anchor, "the homepage cards tab")
        if '<div class="plist" data-cards="1">' not in home:
            home = home.replace(anchor, anchor + '<div class="plist" data-cards="1"></div>', 1)
        home = home.replace('<div class="plist" data-cards="1">', '<div class="plist" data-cards="1">' + link_html, 1)
    else:
        anchor = '</div><a class="morelink" href="/business-financing/">'
        need(home, anchor, "the homepage financing tab")
        home = home.replace(anchor, link_html + anchor, 1)
    home = edit_ld(home, lambda o: o.get("@type") == "Organization" and _add_know(o, p["name"]))
    wr("index.html", home)

    foot_anchor = '</ul></div>\n<div><h2>Industries</h2>'
    for f in pages():
        t = rd(f)
        if foot_anchor in t:
            wr(f, t.replace(foot_anchor, '<li data-product="' + pid + '"><a href="' + url + '">' + esc(p["name"]) + "</a></li>" + foot_anchor, 1))

    learn = rd("learn/index.html")
    q, a = p["learnFaq"]["q"], p["learnFaq"]["a"]
    need(learn, "<h2>Merchant cash advances</h2>", "the Learn page")
    learn = learn.replace("<h2>Merchant cash advances</h2>", '<div class="qa" data-product="' + pid + '"><h3>' + esc(q) + "</h3><p>" + esc(a) + "</p></div><h2>Merchant cash advances</h2>", 1)
    learn = edit_ld(learn, lambda o: o.get("@type") == "FAQPage" and _add_q(o, q, a))
    wr("learn/index.html", learn)

    if p.get("applyUse"):
        ap = rd("apply/index.html")
        need(ap, "<option>Other</option>", "the application")
        ap = ap.replace("<option>Other</option>", '<option data-product="' + pid + '">' + esc(p["applyUse"]) + "</option><option>Other</option>", 1)
        wr("apply/index.html", ap)

    if p.get("disclosureTitle"):
        fd = rd("financing-disclosures/index.html")
        need(fd, "<h2>Fees to us</h2>", "the Financing Disclosures page")
        fd = fd.replace("<h2>Fees to us</h2>", '<h2 data-product="' + pid + '">' + esc(p["disclosureTitle"]) + '</h2>\n<p data-product="' + pid + '">' + esc(p["disclosure"]) + "</p>\n<h2>Fees to us</h2>", 1)
        wr("financing-disclosures/index.html", fd)

    sm = rd("sitemap.xml")
    sm = sm.replace("</urlset>", "<url><loc>" + SITE + url + "</loc><lastmod>" + today.isoformat() + "</lastmod></url>\n</urlset>", 1)
    wr("sitemap.xml", sm)

    ll = rd("llms.txt")
    need(ll, "\n\n## Industries", "llms.txt")
    ll = ll.replace("\n\n## Industries", "\n- [" + p["name"] + "](" + SITE + url + "): " + p["short"] + "\n\n## Industries", 1)
    wr("llms.txt", ll)

    p["active"] = True
    p["activatedOn"] = today.isoformat()


def deactivate(p):
    remove_everywhere(p)
    p["active"] = False
    p.pop("activatedOn", None)


def main():
    ap = argparse.ArgumentParser(description="Turn Solivé financing products on or off.")
    ap.add_argument("action", choices=["status", "activate", "deactivate"])
    ap.add_argument("product", nargs="?")
    ap.add_argument("--partner", action="append", default=[])
    ap.add_argument("--reviewed", action="store_true")
    ap.add_argument("--link", default="")
    a = ap.parse_args()
    if not (os.path.exists("CNAME") and os.path.exists(CONFIG)):
        raise SystemExit("Run this from the solive site folder.")
    cfg = load()
    if a.action == "status":
        for p in cfg["products"]:
            print("%-32s %-8s partners: %-30s review: %s" % (p["id"], "ACTIVE" if p.get("active") else "off", ", ".join(p.get("partners", [])) or "none", "done" if p.get("complianceReviewed") else "pending"))
        return
    if not a.product:
        raise SystemExit("Name a product. Run: status")
    p = find(cfg, a.product)
    if a.action == "activate":
        activate(p, a.partner, a.reviewed, a.link)
        msg = p["name"] + " is now live."
    else:
        deactivate(p)
        msg = p["name"] + " is now off."
    save(cfg)
    regen_llms_full()
    bump_versions()
    print(msg)


if __name__ == "__main__":
    main()

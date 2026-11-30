// Tests de src/proxy.ts: `npm test`.
import assert from "node:assert/strict";
import { afterEach, describe, it } from "vitest";
import { NextRequest } from "next/server";
import { getRewrittenUrl, isRewrite, unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config, getRequestHost, isComingSoonOn, proxy } from "./proxy";

function request(path: string, headers: Record<string, string>) {
  return new NextRequest(`http://localhost:3000${path}`, { headers });
}

function run(path: string, headers: Record<string, string>, comingSoon?: string) {
  if (comingSoon === undefined) delete process.env.COMING_SOON;
  else process.env.COMING_SOON = comingSoon;
  return proxy(request(path, headers));
}

afterEach(() => {
  delete process.env.COMING_SOON;
});

describe("isComingSoonOn", () => {
  for (const value of ["true", "TRUE", "True", '"true"', "'true'", "  true  ", ' "TRUE" ', "1", " 1 ", '"1"']) {
    it(`activo con ${JSON.stringify(value)}`, () => assert.equal(isComingSoonOn(value), true));
  }
  for (const value of [undefined, "", "   ", "false", "FALSE", "0", '""', "yes", "on"]) {
    it(`apagado con ${JSON.stringify(value)}`, () => assert.equal(isComingSoonOn(value), false));
  }
});

describe("getRequestHost", () => {
  it("prefiere x-forwarded-host sobre host", () => {
    const headers = new Headers({ "x-forwarded-host": "TierraCoffee.com", host: "internal:3000" });
    assert.equal(getRequestHost(headers), "tierracoffee.com");
  });
  it("usa host como respaldo, sin puerto", () => {
    assert.equal(getRequestHost(new Headers({ host: "WWW.tierracoffee.com:443" })), "www.tierracoffee.com");
  });
  it("toma el primer valor de una lista", () => {
    assert.equal(getRequestHost(new Headers({ "x-forwarded-host": "tierracoffee.com, proxy.internal" })), "tierracoffee.com");
  });
  it("devuelve vacío sin headers", () => assert.equal(getRequestHost(new Headers()), ""));
});

describe("proxy en el dominio propio", () => {
  for (const host of ["tierracoffee.com", "www.tierracoffee.com", "TIERRACOFFEE.COM:3000"]) {
    for (const path of ["/", "/menu", "/no-existe/abc"]) {
      it(`${host}${path} con flag on → rewrite a /coming-soon`, () => {
        const response = run(path, { host }, "true");
        assert.equal(isRewrite(response), true);
        assert.equal(new URL(getRewrittenUrl(response)!).pathname, "/coming-soon");
        assert.equal(response.headers.get("x-coming-soon"), "on");
        assert.equal(response.headers.get("x-robots-tag"), null);
      });
    }

    it(`${host} con flag off → sitio completo`, () => {
      const response = run("/menu", { host }, "false");
      assert.equal(isRewrite(response), false);
      assert.equal(response.headers.get("x-coming-soon"), "off");
    });
  }

  it("flag ausente → sitio completo", () => {
    const response = run("/", { host: "tierracoffee.com" });
    assert.equal(isRewrite(response), false);
    assert.equal(response.headers.get("x-coming-soon"), "off");
  });

  it('acepta valores tolerados ("true" con comillas, 1)', () => {
    assert.equal(isRewrite(run("/", { host: "tierracoffee.com" }, ' "true" ')), true);
    assert.equal(isRewrite(run("/", { host: "tierracoffee.com" }, "1")), true);
  });

  it("lee el dominio de x-forwarded-host (como lo manda Vercel)", () => {
    const response = run("/", { "x-forwarded-host": "www.tierracoffee.com", host: "tierra-web.vercel.app" }, "true");
    assert.equal(isRewrite(response), true);
    assert.equal(response.headers.get("x-coming-soon"), "on");
  });
});

describe("proxy en *.vercel.app", () => {
  for (const host of ["tierra-web.vercel.app", "tierra-web-git-feature-x-equipo.vercel.app"]) {
    it(`${host} con flag on → sitio completo + noindex`, () => {
      const response = run("/", { host }, "true");
      assert.equal(isRewrite(response), false);
      assert.equal(response.headers.get("x-robots-tag"), "noindex");
      assert.equal(response.headers.get("x-coming-soon"), null);
    });
  }

  it("x-forwarded-host de vercel.app gana sobre host", () => {
    const response = run("/", { "x-forwarded-host": "tierra-web.vercel.app", host: "tierracoffee.com" }, "true");
    assert.equal(isRewrite(response), false);
    assert.equal(response.headers.get("x-robots-tag"), "noindex");
  });
});

describe("proxy en otros hosts", () => {
  it("localhost → sitio completo, sin headers extra", () => {
    const response = run("/", { host: "localhost:3000" }, "true");
    assert.equal(isRewrite(response), false);
    assert.equal(response.headers.get("x-coming-soon"), null);
    assert.equal(response.headers.get("x-robots-tag"), null);
  });
  it("un dominio parecido no cuenta como propio", () => {
    assert.equal(isRewrite(run("/", { host: "tierracoffee.com.evil.test" }, "true")), false);
  });
});

describe("matcher", () => {
  const matches = (url: string) => unstable_doesMiddlewareMatch({ config, url });

  it("el patrón conserva el escape del punto", () => {
    assert.equal(config.matcher, "/((?!_next/|.*\\..*).*)");
  });

  for (const url of ["/", "/menu", "/nosotros", "/contacto", "/coming-soon", "/a/b/c", "/menu?x=1"]) {
    it(`intercepta ${url}`, () => assert.equal(matches(url), true));
  }

  for (const url of [
    "/_next/static/chunks/main.js",
    "/_next/static/css/app.css",
    "/_next/image?url=%2Fx.png&w=640&q=75",
    "/favicon.ico",
    "/robots.txt",
    "/brand/logos/isotipo-aqua.svg",
    "/ritual/v1/frame-001.webp",
    "/fonts/satoshi.woff2",
  ]) {
    it(`no intercepta ${url}`, () => assert.equal(matches(url), false));
  }
});

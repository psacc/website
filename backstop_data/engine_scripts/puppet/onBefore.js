module.exports = async (page, scenario, vp) => {
  await require('./loadCookies')(page, scenario);

  // The joke isn't part of this visual assertion, but hidden content still
  // takes up space. Keep a real, fixed joke so mobile page height is repeatable.
  await page.evaluateOnNewDocument(() => {
    const fetch = window.fetch.bind(window);
    window.fetch = (resource, options) => {
      if (typeof resource === 'string' && resource === './code_pun/pun.txt') {
        return Promise.resolve(
          new Response("python: try: life.makeSense() except: pass # Just like in real life.\n")
        );
      }
      return fetch(resource, options);
    };
  });
};

(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const currentTheme = () => (root.dataset.theme === "light" ? "light" : "dark");

  const syncTheme = (theme) => {
    root.dataset.theme = theme;
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(theme === "dark"));
      themeBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "light" ? "#f6f4ef" : "#11100e");
    }
  };

  syncTheme(currentTheme());

  themeBtn?.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    syncTheme(next);
    try {
      localStorage.setItem("d71-theme", next);
    } catch {}
  });

  // Interactive coupling between route schematic and project ledger
  const schematic = document.getElementById("route-schematic");
  const readout = document.getElementById("schematic-readout");
  const defaultReadout = "https://d71.dev/";

  const setActiveRoute = (route) => {
    if (!schematic) return;
    const nodes = schematic.querySelectorAll("[data-route]");
    if (!route) {
      schematic.classList.remove("has-active");
      nodes.forEach((el) => el.classList.remove("is-active"));
      if (readout) readout.textContent = defaultReadout;
      return;
    }

    schematic.classList.add("has-active");
    let activeUrl = defaultReadout;
    nodes.forEach((el) => {
      const match = el.dataset.route === route;
      el.classList.toggle("is-active", match);
      if (match && el.dataset.url) {
        activeUrl = el.dataset.url;
      }
    });
    if (readout) readout.textContent = activeUrl;
  };

  document.querySelectorAll(".route-node, .entry[data-route]").forEach((el) => {
    const route = el.dataset.route;
    el.addEventListener("mouseenter", () => setActiveRoute(route));
    el.addEventListener("focusin", () => setActiveRoute(route));
    el.addEventListener("mouseleave", () => setActiveRoute(null));
    el.addEventListener("focusout", (event) => {
      if (!el.contains(event.relatedTarget)) {
        setActiveRoute(null);
      }
    });
  });

  // Filter controls
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const entries = Array.from(document.querySelectorAll("#project-ledger .entry"));
  const emptyState = document.getElementById("empty-filter");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      filterButtons.forEach((other) => {
        other.setAttribute("aria-pressed", String(other === btn));
      });

      let visible = 0;
      entries.forEach((entry) => {
        const cats = (entry.dataset.categories || "").split(/\s+/);
        const show = filter === "all" || cats.includes(filter);
        entry.hidden = !show;
        if (show) visible += 1;
      });

      if (emptyState) {
        emptyState.hidden = visible > 0;
      }
    });
  });

  // Copy command buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied";
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      } catch {
        btn.textContent = "Copy failed";
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      }
    });
  });
})();

export const TAILWIND_BROWSER =
  "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"

export const CHART_COMPAT_SCRIPT = String.raw`
(function () {
  var current;

  function cssVar(name) {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim();
  }

  function resolve(value) {
    if (typeof value === "string") {
      return value.replace(
        /var\((--[\w-]+)\)/g,
        function (match, name) {
          return cssVar(name) || match;
        }
      );
    }

    if (Array.isArray(value)) {
      return value.map(resolve);
    }

    if (
      value &&
      typeof value === "object" &&
      Object.getPrototypeOf(value) === Object.prototype
    ) {
      var out = {};

      for (var key in value) {
        out[key] = resolve(value[key]);
      }

      return out;
    }

    return value;
  }

  function getChartColors() {
    return [
      cssVar("--chart-1"),
      cssVar("--chart-2"),
      cssVar("--chart-3"),
      cssVar("--chart-4"),
      cssVar("--chart-5")
    ].filter(Boolean);
  }

  function applyTheme(Chart) {
    try {
      var colors = getChartColors();

      Chart.defaults.color =
        cssVar("--foreground") ||
        cssVar("--muted-foreground");

      Chart.defaults.borderColor =
        cssVar("--border");

      Chart.defaults.font.family =
        cssVar("--font-sans") ||
        "ui-sans-serif, system-ui, sans-serif";

      Chart.defaults.elements.line.borderWidth = 2;

      if (colors.length) {
        Chart.defaults.elements.line.borderColor = colors[0];
        Chart.defaults.elements.point.backgroundColor = colors[0];
        Chart.defaults.elements.point.borderColor = colors[0];

        Chart.defaults.elements.bar.backgroundColor = colors[0];
        Chart.defaults.elements.bar.borderColor = colors[0];

        Chart.defaults.elements.arc.backgroundColor = colors;
        Chart.defaults.elements.arc.borderColor =
          cssVar("--background") || "#fff";
      }
    } catch (e) {}
  }


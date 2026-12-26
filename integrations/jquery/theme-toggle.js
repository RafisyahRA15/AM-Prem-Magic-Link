jQuery(function ($) {
  $("[data-blue-mode]").on("click", function () {
    const mode = $(this).attr("data-blue-mode");
    if (mode !== "light" && mode !== "dark") return;
    document.documentElement.dataset.blueTheme = mode;
    $("[data-blue-mode]").attr("aria-pressed", "false");
    $(this).attr("aria-pressed", "true");
  });
});

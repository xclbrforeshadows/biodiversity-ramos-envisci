(function () {
  "use strict";

  // ---- Accessibility: text size + contrast ----
  var a11yBtn = document.getElementById("a11y-btn");
  var a11yPanel = document.getElementById("a11y-panel");
  var menuBtn = document.getElementById("menu-btn");
  var menuPanel = document.getElementById("menu-panel");

  function loadA11y() {
    var text = localStorage.getItem("arc-text") || "md";
    var contrast = localStorage.getItem("arc-contrast") || "standard";
    document.documentElement.dataset.text = text;
    document.documentElement.dataset.contrast = contrast;
    document.querySelectorAll("[data-text]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-text") === text ? "true" : "false");
      btn.classList.toggle("active", btn.getAttribute("data-text") === text);
    });
    document.querySelectorAll("[data-contrast]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-contrast") === contrast ? "true" : "false");
      btn.classList.toggle("active", btn.getAttribute("data-contrast") === contrast);
    });
  }

  loadA11y();

  if (a11yBtn && a11yPanel) {
    a11yBtn.addEventListener("click", function () {
      var open = a11yPanel.hasAttribute("hidden");
      if (open) {
        a11yPanel.removeAttribute("hidden");
        a11yBtn.setAttribute("aria-expanded", "true");
        if (menuPanel) {
          menuPanel.setAttribute("hidden", "");
          if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
        }
      } else {
        a11yPanel.setAttribute("hidden", "");
        a11yBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  document.querySelectorAll("[data-text]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-text");
      document.documentElement.dataset.text = value;
      localStorage.setItem("arc-text", value);
      document.querySelectorAll("[data-text]").forEach(function (b) {
        var on = b.getAttribute("data-text") === value;
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.classList.toggle("active", on);
      });
    });
  });

  document.querySelectorAll("[data-contrast]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-contrast");
      document.documentElement.dataset.contrast = value;
      localStorage.setItem("arc-contrast", value);
      document.querySelectorAll("[data-contrast]").forEach(function (b) {
        var on = b.getAttribute("data-contrast") === value;
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.classList.toggle("active", on);
      });
    });
  });

  // ---- Mobile menu ----
  if (menuBtn && menuPanel) {
    menuBtn.addEventListener("click", function () {
      var open = menuPanel.hasAttribute("hidden");
      if (open) {
        menuPanel.removeAttribute("hidden");
        menuBtn.setAttribute("aria-expanded", "true");
        if (a11yPanel) {
          a11yPanel.setAttribute("hidden", "");
          if (a11yBtn) a11yBtn.setAttribute("aria-expanded", "false");
        }
      } else {
        menuPanel.setAttribute("hidden", "");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });

    menuPanel.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menuPanel.setAttribute("hidden", "");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ---- Species filter ----
  var speciesList = document.getElementById("species-list");
  var filterCount = document.getElementById("filter-count");
  var filterButtons = document.querySelectorAll("[data-filter]");

  function applyFilter(filter) {
    if (!speciesList) return;
    var items = speciesList.querySelectorAll(".species");
    var shown = 0;
    items.forEach(function (item) {
      var rank = item.getAttribute("data-rank");
      var recovering = item.getAttribute("data-recovering") === "true";
      var match =
        filter === "all" ||
        (filter === "recovering" && recovering) ||
        rank === filter;
      if (match) {
        item.removeAttribute("hidden");
        shown += 1;
      } else {
        item.setAttribute("hidden", "");
      }
    });
    if (filterCount) {
      filterCount.textContent = "Showing " + shown + " of " + items.length;
    }
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterButtons.forEach(function (b) {
        var on = b.getAttribute("data-filter") === filter;
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.classList.toggle("active", on);
      });
      applyFilter(filter);
    });
  });

  // ---- Quiz ----
  var form = document.getElementById("quiz-form");
  var quizError = document.getElementById("quiz-error");
  var quizScore = document.getElementById("quiz-score");
  var quizReset = document.getElementById("quiz-reset");
  var answers = { q1: "1", q2: "1", q3: "2", q4: "2", q5: "1" };

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var missing = false;
      Object.keys(answers).forEach(function (key) {
        if (data.get(key) === null) missing = true;
      });

      if (missing) {
        if (quizError) {
          quizError.hidden = false;
        }
        if (quizScore) quizScore.hidden = true;
        form.querySelectorAll(".quiz-why").forEach(function (el) {
          el.hidden = true;
        });
        return;
      }

      if (quizError) quizError.hidden = true;

      var score = 0;
      Object.keys(answers).forEach(function (key) {
        var fieldset = form.querySelector('input[name="' + key + '"]').closest("fieldset");
        var why = fieldset.querySelector(".quiz-why");
        var picked = data.get(key);
        var correct = picked === answers[key];
        if (correct) score += 1;
        if (why) {
          why.hidden = false;
          why.classList.toggle("correct", correct);
          why.classList.toggle("wrong", !correct);
          var prefix = correct ? "Correct. " : "Not quite. ";
          var body = why.textContent.replace(/^(Correct\.|Not quite\.)\s*/, "");
          why.innerHTML = prefix + "<span>" + body + "</span>";
        }
      });

      if (quizScore) {
        quizScore.hidden = false;
        quizScore.textContent = score + " out of 5";
      }
    });
  }

  if (quizReset && form) {
    quizReset.addEventListener("click", function () {
      form.reset();
      form.querySelectorAll(".quiz-why").forEach(function (el) {
        el.hidden = true;
        el.classList.remove("correct", "wrong");
      });
      if (quizError) quizError.hidden = true;
      if (quizScore) quizScore.hidden = true;
    });
  }
})();

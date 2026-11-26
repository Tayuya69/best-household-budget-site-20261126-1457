// HomeLedger router: hash routes, one per page, every page reached by a link.
// Routes: #/ dashboard, #/transactions, #/budget, #/goals, #/reports, #/about.
// An unknown hash falls back to the dashboard.

var HLRoutes = {
  '': 'dashboard',
  '/': 'dashboard',
  '/transactions': 'transactions',
  '/budget': 'budget',
  '/goals': 'goals',
  '/reports': 'reports',
  '/about': 'about'
};

function hlCurrentRoute() {
  var hash = window.location.hash || '#/';
  var path = hash.slice(1);
  return HLRoutes[path] || 'dashboard';
}

function hlRender() {
  var route = hlCurrentRoute();
  var main = document.getElementById('app');
  if (!main) return;
  var fn = HLViews[route];
  if (typeof fn === 'function') fn(main);
  // Nav active state follows the route.
  var links = document.querySelectorAll('.nav a');
  links.forEach(function (a) {
    var href = a.getAttribute('href') || '';
    var p = href.slice(1);
    var r = HLRoutes[p] || 'dashboard';
    if (r === route) a.classList.add('active');
    else a.classList.remove('active');
  });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', hlRender);

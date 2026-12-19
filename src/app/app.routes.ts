import { Routes } from '@angular/router';

import { cartgardGuard } from './Gards/cartgard-guard';

// export const routes: Routes = [
//   {path:'',component:ProductsLayout},
//   {path:'categories' , component:AllCategory},
//   {path:'categories/:id',component:CategoryLayout},
//   {path:'search/:srh',component:SearchLayout},
//   {path:'products/:id',component:ProductDetails},
//   {path:'signup',component:Signup},
//   {path:'signin',component:Signin},
//   {path:'cart',component:CartLayout,canActivate:[cartgardGuard]},
//   {path:'orders',component:OrderLayout,canActivate:[cartgardGuard]}
// ];

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./Components/products-layout/products-layout')
        .then(m => m.ProductsLayout)
  },

  {
    path: 'categories',
    loadComponent: () =>
      import('./Components/all-category/all-category')
        .then(m => m.AllCategory)
  },

  {
    path: 'categories/:id',
    loadComponent: () =>
      import('./Components/category-layout/category-layout')
        .then(m => m.CategoryLayout)
  },

  {
    path: 'search/:srh',
    loadComponent: () =>
      import('./Components/search-layout/search-layout')
        .then(m => m.SearchLayout)
  },

  {
    path: 'products/:id',
    loadComponent: () =>
      import('./Components/product-details/product-details')
        .then(m => m.ProductDetails)
  },

  {
    path: 'signup',
    loadComponent: () =>
      import('./Components/signup/signup')
        .then(m => m.Signup)
  },

  {
    path: 'signin',
    loadComponent: () =>
      import('./Components/signin/signin')
        .then(m => m.Signin)
  },

  {
    path: 'cart',
    loadComponent: () =>
      import('./Components/cart-layout/cart-layout')
        .then(m => m.CartLayout),
    canActivate: [cartgardGuard]
  },

  {
    path: 'orders',
    loadComponent: () =>
      import('./Components/order-layout/order-layout')
        .then(m => m.OrderLayout),
    canActivate: [cartgardGuard]
  },

  {
    path: 'order-layout',
    redirectTo: 'orders',
    pathMatch: 'full'
  },
  {
    path: 'all-category',
    redirectTo: 'categories',
    pathMatch: 'full'
  },
  {
    path: 'category-layout/:id',
    redirectTo: 'categories/:id'
  },
  {
    path: 'search-layout/:srh',
    redirectTo: 'search/:srh'
  },
  {
    path: 'product-details/:id',
    redirectTo: 'products/:id'
  },
  {
    path: 'cart-layout',
    redirectTo: 'cart',
    pathMatch: 'full'
  }
];

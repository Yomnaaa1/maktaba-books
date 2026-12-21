import { Routes } from '@angular/router';
import { AdminPage } from './pages/admin/admin';
import { LibraryPage } from './pages/library/library';

export const routes: Routes = [
  { path: '', component: LibraryPage },
  { path: 'admin', component: AdminPage },
  { path: '**', redirectTo: '' },
];

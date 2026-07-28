import {
  Route,
  createBrowserRouter,
  RouterProvider,
  createRoutesFromElements
} from 'react-router-dom';

import WelcomePage from "./Pages/WelcomePage";
import MainLayout from './Layout/MainLayout';
import UserRolePage from './Pages/UserRolePage';

const router = createBrowserRouter(
  createRoutesFromElements(

      <Route path="/" element={<MainLayout />}>
      <Route index element={<WelcomePage />} />
      <Route path="userRoles" element={<UserRolePage />} />
    </Route>

  )
);


const App = () => {
  return <RouterProvider router={router}/>
};

export default App;
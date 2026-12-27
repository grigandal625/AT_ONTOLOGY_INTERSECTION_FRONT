import { createBrowserRouter, RouterProvider } from "react-router";
import { App as AntApp } from "antd";
import AppLayout from "./components/AppLayout";
import GeneralizationPage from "./pages/GeneralizationPage";
import SettingsPage from "./pages/SettingsPage";
import TokenPage from "./pages/TokenPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout title="Пересечение онтологий" />,
    children: [
      { index: true, element: <GeneralizationPage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "token", element: <TokenPage /> },
    ],
  },
]);

export default function App() {
  return (
    <AntApp>
      <RouterProvider router={router} />
    </AntApp>
  );
}

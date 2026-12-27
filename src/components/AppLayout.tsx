import { Layout, Menu, Tag } from "antd";
import { Outlet, useLocation, useNavigate } from "react-router";
import { getAuthToken } from "../api/client";

const { Header, Content } = Layout;

interface Props {
  title: string;
}

export default function AppLayout({ title }: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const tokenPresent = Boolean(getAuthToken());
  const selectedKey = location.pathname.startsWith("/settings")
    ? "/settings"
    : location.pathname.startsWith("/token")
      ? "/token"
      : "/";

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header className="main-header">
        <span className="main-header-title">{title}</span>
        <Menu
          theme="dark"
          mode="horizontal"
          className="main-menu"
          selectedKeys={[selectedKey]}
          items={[
            { key: "/", label: "Операция" },
            { key: "/settings", label: "Настройки" },
            { key: "/token", label: "Токен" },
          ]}
          onClick={(info) => navigate(info.key)}
        />
        <Tag color={tokenPresent ? "green" : "default"}>
          {tokenPresent ? "Токен установлен" : "Анонимно"}
        </Tag>
      </Header>
      <Content>
        <div className="page-container">
          <Outlet />
        </div>
      </Content>
    </Layout>
  );
}

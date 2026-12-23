import React from "react";
import { Card, Typography, Button, Alert } from "antd";
import { Flex } from "@/primitives";
import {
  ClockCircleOutlined,
  LogoutOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { useAuth } from "../contexts/AuthContext";
import "./AuthPages.css";

const { Title, Text, Paragraph } = Typography;

const PendingApprovalPage: React.FC = () => {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <Card className="auth-card auth-card--centered">
          <div className="auth-header">
            <Flex vertical gap="large" align="center">
              <ClockCircleOutlined className="auth-hero-icon auth-hero-icon--warning" />
              <Title level={2}>{t("auth.pendingApproval.title")}</Title>
            </Flex>
          </div>

          <Alert
            message={t("auth.pendingApproval.alertTitle")}
            description={
              <div>
                <Paragraph>
                  {t("auth.pendingApproval.greeting", {
                    email:
                      user?.email || t("auth.pendingApproval.defaultGreeting"),
                  })}
                </Paragraph>
                <Paragraph>{t("auth.pendingApproval.description1")}</Paragraph>
                <Paragraph strong>
                  {t("auth.pendingApproval.description2")}
                </Paragraph>
                <Paragraph type="secondary">
                  {t("auth.pendingApproval.description3")}
                </Paragraph>
              </div>
            }
            type="warning"
            showIcon
            icon={<UserOutlined />}
            className="auth-alert"
          />

          <Flex vertical gap="middle" align="center">
            <Text type="secondary">
              {t("auth.pendingApproval.contactInfo")}
            </Text>

            <Button
              type="primary"
              icon={<LogoutOutlined />}
              onClick={handleSignOut}
              size="large"
              className="auth-logout-btn">
              {t("common.buttons.logout")}
            </Button>
          </Flex>
        </Card>
      </div>
    </div>
  );
};

export default PendingApprovalPage;

import { RouterProvider } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ChildProvider } from "./contexts/ChildContext";
import { AllChildrenProvider } from "./contexts/AllChildrenContext";
import { ContextErrorBoundary } from "./components/ErrorBoundary";
import { UiModeProvider } from "./contexts/UiModeContext";
import { UiModePrimitives } from "./contexts/UiModePrimitives";
import { PendingApprovalsCountProvider } from "./contexts/PendingApprovalsCountContext";
import { router } from "./routes/router";
import { Button, PageLoading, Result } from "@/primitives";
import { useTranslation } from "react-i18next";
import "./App.css";

function AppContent() {
  const { loading, error } = useAuth();
  const { t } = useTranslation();

  // Show error state with recovery options
  if (error && !loading) {
    return (
      <div className="app-auth-error">
        <Result
          status="error"
          title={t("errors.auth.title")}
          subTitle={error}
          extra={[
            <Button
              type="primary"
              key="retry"
              onClick={() => window.location.reload()}>
              {t("errors.auth.retry")}
            </Button>,
          ]}
        />
      </div>
    );
  }

  if (loading) {
    return <PageLoading fullScreen />;
  }

  return <RouterProvider router={router} />;
}

function App() {
  return (
    <ContextErrorBoundary>
      <UiModeProvider>
        <UiModePrimitives>
          <AuthProvider>
            <PendingApprovalsCountProvider>
              <ChildProvider>
                <AllChildrenProvider>
                  <AppContent />
                </AllChildrenProvider>
              </ChildProvider>
            </PendingApprovalsCountProvider>
          </AuthProvider>
        </UiModePrimitives>
      </UiModeProvider>
    </ContextErrorBoundary>
  );
}

export default App;

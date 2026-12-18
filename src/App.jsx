import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import ProtectedRoute from "./components/routing/ProtectedRoute";
import PublicOnlyRoute from "./components/routing/PublicOnlyRoute";
import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";

const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("./pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/auth/ResetPasswordPage"));

const CreateCustomerPage = lazy(() => import("./pages/customers/CreateCustomerPage"));
const CreateCustomerSitePage = lazy(() => import("./pages/customers/CreateCustomerSitePage"));
const CustomerDetailsPage = lazy(() => import("./pages/customers/CustomerDetailsPage"));
const CustomersPage = lazy(() => import("./pages/customers/CustomersPage"));
const EditCustomerPage = lazy(() => import("./pages/customers/EditCustomerPage"));
const EditCustomerSitePage = lazy(() => import("./pages/customers/EditCustomerSitePage"));

const DashboardPage = lazy(() => import("./pages/dashboard/DashboardPage"));

const AssetDetailsPage = lazy(() => import("./pages/equipment/AssetDetailsPage"));
const CreateAssetPage = lazy(() => import("./pages/equipment/CreateAssetPage"));
const EditAssetPage = lazy(() => import("./pages/equipment/EditAssetPage"));
const EquipmentPage = lazy(() => import("./pages/equipment/EquipmentPage"));

const CreateJobPage = lazy(() => import("./pages/jobs/CreateJobPage"));
const EditJobPage = lazy(() => import("./pages/jobs/EditJobPage"));
const JobDetailsPage = lazy(() => import("./pages/jobs/JobDetailsPage"));
const JobsPage = lazy(() => import("./pages/jobs/JobsPage"));

const CreateTeamMemberPage = lazy(() => import("./pages/teams/CreateTeamMemberPage"));
const EditTeamMemberPage = lazy(() => import("./pages/teams/EditTeamMemberPage"));
const TeamMemberDetailsPage = lazy(() => import("./pages/teams/TeamMemberDetailsPage"));
const TeamsPage = lazy(() => import("./pages/teams/TeamsPage"));

const WorkspaceSettingsPage = lazy(() => import("./pages/workspace/WorkspaceSettingsPage"));
const WorkspaceSetupPage = lazy(() => import("./pages/workspace/WorkspaceSetupPage"));

function renderPage(Page) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-gray-500" role="status">
          Loading page...
        </div>
      }
    >
      <Page />
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route element={<AuthLayout />}>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={renderPage(LoginPage)} />
            <Route path="/register" element={renderPage(RegisterPage)} />
          </Route>

          <Route path="/forgot-password" element={renderPage(ForgotPasswordPage)} />
          <Route path="/reset-password" element={renderPage(ResetPasswordPage)} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={renderPage(DashboardPage)} />
            <Route path="/workspace/setup" element={renderPage(WorkspaceSetupPage)} />

            <Route path="/jobs" element={renderPage(JobsPage)} />
            <Route path="/jobs/new" element={renderPage(CreateJobPage)} />
            <Route path="/jobs/:jobId" element={renderPage(JobDetailsPage)} />
            <Route path="/jobs/:jobId/edit" element={renderPage(EditJobPage)} />

            <Route path="/customers" element={renderPage(CustomersPage)} />
            <Route path="/customers/new" element={renderPage(CreateCustomerPage)} />
            <Route path="/customers/:customerId" element={renderPage(CustomerDetailsPage)} />
            <Route path="/customers/:customerId/edit" element={renderPage(EditCustomerPage)} />
            <Route
              path="/customers/:customerId/sites/new"
              element={renderPage(CreateCustomerSitePage)}
            />
            <Route
              path="/customers/:customerId/sites/:siteId/edit"
              element={renderPage(EditCustomerSitePage)}
            />

            <Route path="/teams" element={renderPage(TeamsPage)} />
            <Route path="/teams/new" element={renderPage(CreateTeamMemberPage)} />
            <Route path="/teams/:profileId" element={renderPage(TeamMemberDetailsPage)} />
            <Route path="/teams/:profileId/edit" element={renderPage(EditTeamMemberPage)} />

            <Route path="/equipment" element={renderPage(EquipmentPage)} />
            <Route path="/equipment/new" element={renderPage(CreateAssetPage)} />
            <Route path="/equipment/:assetId" element={renderPage(AssetDetailsPage)} />
            <Route path="/equipment/:assetId/edit" element={renderPage(EditAssetPage)} />

            <Route path="/settings" element={renderPage(WorkspaceSettingsPage)} />
          </Route>
        </Route>

        <Route path="*" element={renderPage(NotFoundPage)} />
      </Routes>
    </BrowserRouter>
  );
}

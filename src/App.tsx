import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Fragment, type ReactNode } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { StudioProvider } from './contexts/StudioContext';
import { ProProvider } from './contexts/ProContext';
import { SpacesProvider } from './contexts/SpacesContext';
import { ToastProvider } from './components/ui';
import ProtectedRoute from './components/ProtectedRoute';
import GridGuides from './components/GridGuides';
import PulseDock from './components/PulseDock';
import {AccessProvider} from './components/AccessPreferences';
import StackPanel from './components/StackPanel';
import FocusMode from './components/FocusMode';
import SouthCapsule from './components/SouthCapsule';
import AccountNavigation from './components/AccountNavigation';
import StudioLayout from './components/StudioLayout';
import ProLayout from './components/ProLayout';
import UniversalLanding from './pages/UniversalLanding';
import UniverseExplore from './pages/UniverseExplore';
import UniverseExample from './pages/UniverseExample';
import MariageLanding from './pages/MariageLanding';
import Spaces from './pages/Spaces';
import PlusStudio from './pages/PlusStudio';
import PersonalAgenda from './pages/PersonalAgenda';
import Booking from './pages/Booking';
import Relations from './pages/Relations';
import Shop from './pages/Shop';
import Control from './pages/Control';
import Atlas from './pages/Atlas';
import DesignSystem from './pages/DesignSystem';
import JournalArticle from './pages/JournalArticle';
import JournalStudio from './pages/JournalStudio';
import Login from './pages/Login';
import PublicSite from './pages/PublicSite';
import PublicProfile from './pages/PublicProfile';
import ProfessionDirectory from './pages/ProfessionDirectory';
import ProfessionExample from './pages/ProfessionExample';
import PublicWorkspace from './pages/PublicWorkspace';
import PrivateWorkspacePreview from './pages/PrivateWorkspacePreview';
import Legal from './pages/Legal';
import Join from './pages/Join';
import Dashboard from './pages/studio/Dashboard';
import Editor from './pages/studio/Editor';
import Guests from './pages/studio/Guests';
import Tables from './pages/studio/Tables';
import Schedule from './pages/studio/Schedule';
import Tasks from './pages/studio/Tasks';
import Budget from './pages/studio/Budget';
import Ideas from './pages/studio/Ideas';
import Communication from './pages/studio/Communication';
import Messages from './pages/studio/Messages';
import Settings from './pages/studio/Settings';
import Providers from './pages/studio/Providers';
import JourJ from './pages/studio/JourJ';
import ProDashboard from './pages/pro/ProDashboard';
import ProAgenda from './pages/pro/ProAgenda';
import ProMariages from './pages/pro/ProMariages';
import ProRequests from './pages/pro/ProRequests';
import ProMissions from './pages/pro/ProMissions';
import ProJourJ from './pages/pro/ProJourJ';
import ProDocuments from './pages/pro/ProDocuments';
import ProBudget from './pages/pro/ProBudget';
import ProMessages from './pages/pro/ProMessages';
import ProPortfolio from './pages/pro/ProPortfolio';
import ProMiniSite from './pages/pro/ProMiniSite';
import ProSettings from './pages/pro/ProSettings';
import ProEspaces from './pages/pro/ProEspaces';
import { handleGoogleRedirect } from './lib/googleAuth';

handleGoogleRedirect();

// Reset account-scoped React state, including route providers and toasts, on identity changes.
function AccountBoundary({children}:{children:ReactNode}){
 const {user}=useAuth();
 return <Fragment key={user?.id||'visitor'}>{children}</Fragment>;
}

export default function App() {
  const embedded=window.self!==window.top&&new URLSearchParams(window.location.search).get('embed')==='workspace';
  return (
    <AuthProvider>
      <BrowserRouter>
        <AccountBoundary>
          <ToastProvider>
          <AccessProvider>
          {!embedded&&<><AccountNavigation />
          <SouthCapsule />
          <FocusMode />
          <StackPanel />
          <PulseDock />
          <GridGuides /></>}
          <Routes>
            <Route
              path="/"
              element={
                <UniversalLanding />
              }
            />
            <Route path="/univers" element={<UniversalLanding />} />
            <Route path="/univers/:id/exemple" element={<UniverseExample />} />
            <Route
              path="/univers/:id"
              element={
                <UniverseExplore />
              }
            />
            <Route path="/mariage" element={<MariageLanding />} />
            <Route path="/journal/:kind/:id/:slug" element={<JournalArticle />} />
            <Route path="/journal-studio" element={<ProtectedRoute><SpacesProvider><JournalStudio /></SpacesProvider></ProtectedRoute>} />
            <Route path="/connexion" element={<Login />} />
            <Route path="/site/:slug" element={<PublicSite />} />
            <Route path="/profil/:slug" element={<PublicProfile />} />
            <Route path="/metiers" element={<ProfessionDirectory />} />
            <Route path="/metiers/:id" element={<ProfessionDirectory />} />
            <Route path="/metiers/:id/exemple" element={<ProfessionExample />} />
            <Route path="/u/:slug" element={<PublicWorkspace />} />
            <Route path="/apercu/:slug" element={<ProtectedRoute><SpacesProvider><PrivateWorkspacePreview /></SpacesProvider></ProtectedRoute>} />
            <Route
              path="/rejoindre"
              element={<Join />}
            />
            <Route path="/legal/:doc" element={<Legal />} />
            <Route path="/plus" element={<ProtectedRoute><SpacesProvider><PlusStudio /></SpacesProvider></ProtectedRoute>} />
            <Route path="/agenda-personnel" element={<ProtectedRoute><SpacesProvider><PersonalAgenda /></SpacesProvider></ProtectedRoute>} />
            <Route path="/relations" element={<ProtectedRoute><SpacesProvider><Relations /></SpacesProvider></ProtectedRoute>} />
            <Route path="/booking" element={<ProtectedRoute><SpacesProvider><Booking /></SpacesProvider></ProtectedRoute>} />
            <Route path="/shop" element={<ProtectedRoute><SpacesProvider><Shop /></SpacesProvider></ProtectedRoute>} />
            <Route path="/design-system" element={<ProtectedRoute><DesignSystem /></ProtectedRoute>} />
            <Route path="/atlas" element={<ProtectedRoute><SpacesProvider><Atlas /></SpacesProvider></ProtectedRoute>} />
            <Route path="/control" element={<ProtectedRoute><Control /></ProtectedRoute>} />
            <Route
              path="/espaces"
              element={
                <ProtectedRoute>
                  <SpacesProvider>
                    <Spaces />
                  </SpacesProvider>
                </ProtectedRoute>
              }
            />
            <Route
              path="/studio"
              element={
                <ProtectedRoute>
                  <StudioProvider>
                    <StudioLayout />
                  </StudioProvider>
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="editeur" element={<Editor />} />
              <Route path="invites" element={<Guests />} />
              <Route path="plan-de-table" element={<Tables />} />
              <Route path="planning" element={<Schedule />} />
              <Route path="taches" element={<Tasks />} />
              <Route path="budget" element={<Budget />} />
              <Route path="idees" element={<Ideas />} />
              <Route path="communication" element={<Communication />} />
              <Route path="messages" element={<Messages />} />
              <Route path="prestataires" element={<Providers />} />
              <Route path="jour-j" element={<JourJ />} />
              <Route path="reglages" element={<Settings />} />
            </Route>
            <Route
              path="/pro"
              element={
                <ProtectedRoute>
                  <SpacesProvider>
                    <ProProvider>
                      <ProLayout />
                    </ProProvider>
                  </SpacesProvider>
                </ProtectedRoute>
              }
            >
              <Route index element={<ProDashboard />} />
              <Route path="agenda" element={<ProAgenda />} />
              <Route path="mariages" element={<ProMariages />} />
              <Route path="demandes" element={<ProRequests />} />
              <Route path="missions" element={<ProMissions />} />
              <Route path="jour-j" element={<ProJourJ />} />
              <Route path="documents" element={<ProDocuments />} />
              <Route path="budget" element={<ProBudget />} />
              <Route path="messages" element={<ProMessages />} />
              <Route path="portfolio" element={<ProPortfolio />} />
              <Route path="espaces" element={<ProEspaces />} />
              <Route path="mini-site" element={<ProMiniSite />} />
              <Route path="reglages" element={<ProSettings />} />
            </Route>
          </Routes>
          </AccessProvider>
          </ToastProvider>
        </AccountBoundary>
      </BrowserRouter>
    </AuthProvider>
  );
}

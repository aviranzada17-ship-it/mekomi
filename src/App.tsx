import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Search } from "./pages/Search";
import { BusinessPage } from "./pages/BusinessPage";
import { NewBusiness } from "./pages/NewBusiness";
import { Dashboard } from "./pages/Dashboard";
import { MapPage } from "./pages/MapPage";
import { Account } from "./pages/Account";
import { RequestService } from "./pages/RequestService";
import { SessionProvider } from "./context/SessionContext";
import { BusinessesProvider } from "./context/BusinessesContext";
import { CartProvider } from "./context/CartContext";
import { UserProvider } from "./context/UserContext";
import { RafflesProvider } from "./context/RafflesContext";
import { StoriesProvider } from "./context/StoriesContext";
import { CommunityProvider } from "./context/CommunityContext";
import { PropertyRequestsProvider } from "./context/PropertyRequestsContext";
import { BusinessPostsProvider } from "./context/BusinessPostsContext";
import { CommunityBoard } from "./pages/CommunityBoard";
import { JobsBoard } from "./pages/JobsBoard";
import { Terms } from "./pages/Terms";
import { Deals } from "./pages/Deals";
import { RealEstate } from "./pages/RealEstate";
import { PublishProperty } from "./pages/PublishProperty";
import { Credits } from "./pages/Credits";
import { NotFound } from "./pages/NotFound";

function App() {
  return (
    <SessionProvider>
      <BusinessesProvider>
        <UserProvider>
          <RafflesProvider>
            <StoriesProvider>
              <CommunityProvider>
                <PropertyRequestsProvider>
                  <BusinessPostsProvider>
                    <CartProvider>
                      <BrowserRouter>
                        <Routes>
                          <Route element={<Layout />}>
                            <Route index element={<Home />} />
                            <Route path="search" element={<Search />} />
                            <Route path="request" element={<RequestService />} />
                            <Route path="map" element={<MapPage />} />
                            <Route path="account" element={<Account />} />
                            <Route path="business/:id" element={<BusinessPage />} />
                            <Route path="new-business" element={<NewBusiness />} />
                            <Route path="dashboard" element={<Dashboard />} />
                            <Route path="community" element={<CommunityBoard />} />
                            <Route path="jobs" element={<JobsBoard />} />
                            <Route path="deals" element={<Deals />} />
                            <Route path="real-estate" element={<RealEstate />} />
                            <Route path="publish-property" element={<PublishProperty />} />
                            <Route path="credits" element={<Credits />} />
                            <Route path="terms" element={<Terms />} />
                            <Route path="*" element={<NotFound />} />
                          </Route>
                        </Routes>
                      </BrowserRouter>
                    </CartProvider>
                  </BusinessPostsProvider>
                </PropertyRequestsProvider>
              </CommunityProvider>
            </StoriesProvider>
          </RafflesProvider>
        </UserProvider>
      </BusinessesProvider>
    </SessionProvider>
  );
}

export default App;

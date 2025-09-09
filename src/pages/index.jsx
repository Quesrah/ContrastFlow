import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Kiosk from "./Kiosk";

import Utilization from "./Utilization";

import Members from "./Members";

import Stations from "./Stations";

import Protocols from "./Protocols";

import MembershipPlans from "./MembershipPlans";

import Subscriptions from "./Subscriptions";

import Products from "./Products";

import StationDisplay from "./StationDisplay";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Kiosk: Kiosk,
    
    Utilization: Utilization,
    
    Members: Members,
    
    Stations: Stations,
    
    Protocols: Protocols,
    
    MembershipPlans: MembershipPlans,
    
    Subscriptions: Subscriptions,
    
    Products: Products,
    
    StationDisplay: StationDisplay,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Kiosk" element={<Kiosk />} />
                
                <Route path="/Utilization" element={<Utilization />} />
                
                <Route path="/Members" element={<Members />} />
                
                <Route path="/Stations" element={<Stations />} />
                
                <Route path="/Protocols" element={<Protocols />} />
                
                <Route path="/MembershipPlans" element={<MembershipPlans />} />
                
                <Route path="/Subscriptions" element={<Subscriptions />} />
                
                <Route path="/Products" element={<Products />} />
                
                <Route path="/StationDisplay" element={<StationDisplay />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}
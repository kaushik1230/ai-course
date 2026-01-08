import React from "react";

import DashboardContent from "../DashboardContent";
import Dashboardnavbar from "../Dashboardnavbar";

function Dashboard() {
  return (
    <div className="w-full">
      <Dashboardnavbar />
      <div className="pt-16 sm:pt-20">
        <DashboardContent />
      </div>
    </div>
  );
}

export default Dashboard;

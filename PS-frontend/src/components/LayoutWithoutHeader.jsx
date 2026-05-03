import React from 'react';
import { Outlet } from 'react-router-dom';

const LayoutWithoutHeader = () => {
  return <Outlet />;
};

export default LayoutWithoutHeader;
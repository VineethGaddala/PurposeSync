import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';

const LayoutWithHeader = ({ hideTopNav = false }) => {
  return (
    <>
      <Header hideTopNav={hideTopNav} />
      <Outlet />
    </>
  );
};

export default LayoutWithHeader;
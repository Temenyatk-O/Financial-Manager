import React from "react";
import Header from "./Header";
import Footer from "./Footer";
//El componente Layout es el contenedor principal de la aplicacion

const Layout = ({ children }) => {
  return (
    <>
      <Header />
      <main className="container">{children}</main>
      <Footer />
    </>
  );
};

export default Layout;

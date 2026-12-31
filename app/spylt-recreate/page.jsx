"use client";

import React, { useEffect } from "react";
import "./globals.css";

import Hero from "@/components/spylt/Hero";
import Message from "@/components/spylt/Message";
import ShowCase from "@/components/spylt/ShowCase";
import Product from "@/components/spylt/Product";
import Features from "@/components/spylt/Features";
import Testimonial from "@/components/spylt/Testimonial";
import PreFooter from "@/components/spylt/PreFooter";
import Footer from "@/components/spylt/Footer";
import Navbar from "@/components/spylt/Navbar";
import Video from "@/components/spylt/Video";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const Page = () => {
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    if (document.readyState === "complete") {
      refresh();
    } else {
      window.addEventListener("load", refresh, { once: true });
    }
    window.addEventListener("resize", refresh);
    return () => window.removeEventListener("resize", refresh);
  }, []);

  return (
    <>
      <Navbar />
      <Hero />
      <Message />
      <ShowCase />
      <Product />
      <Features />
      <Video />
      <Testimonial />
      <PreFooter />
      <Footer />
    </>
  );
};

export default Page;

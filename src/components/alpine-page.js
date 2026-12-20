import React from 'react'
import { Link } from 'gatsby'
import Helmet from 'react-helmet'
import styled from 'styled-components'
import Layout from './layout'
import AlpineBackground from './alpine-background'
import { AlpinePhoto, useAlpinePhotos } from './alpine-photo'
import useGalleryMode from './use-gallery-mode'
import { designFor } from '../utils/designs'

const Shell = styled.div`
  --ink: #f5f4ec;
  --gutter: clamp(1.25rem, 2.65vw, 3.5rem);
  position: relative;
  isolation: isolate;
  min-height: 100svh;
  padding: 0 var(--gutter) 3rem;
  color: var(--ink);
  font-family: 'Crimson Text', Georgia, 'Times New Roman', serif;
  letter-spacing: -0.015em;

  h1,
  h2,
  p {
    margin: 0;
    color: inherit;
    letter-spacing: inherit;
  }
  h2 {
    font-family: inherit;
    font-weight: 400;
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  a:hover,
  [aria-current='page'] {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  a:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 6px;
  }
  &[data-page] #photo-backdrop {
    position: fixed;
  }
  &[data-page='open']::after {
    content: '';
    position: fixed;
    inset: 0;
    z-index: -1;
    background: linear-gradient(100deg, #081d2bef, #0c2636cf 50%, #0c263634);
  }
  @media (max-width: 760px) {
    &[data-page='open']::after {
      background: #0b202fc9;
    }
  }
`

const TopBar = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem 2rem;
  padding: 0.8rem 0 0.3rem;
  font-size: clamp(1.1rem, 1.4vw, 1.4rem);
  line-height: 1.3;
  text-shadow: 0 1px 8px #10232b;
  nav {
    display: flex;
    gap: clamp(1.25rem, 2.2vw, 2.5rem);
  }
  a {
    display: inline-block;
    padding: 0.25rem 0;
  }
  @media (max-width: 760px) {
    padding: 1rem 0 0.5rem;
    font-size: 1rem;
    nav {
      gap: 1rem;
    }
  }
`

const SiteName = styled(Link)`
  font-family: 'Alpine Title', 'Inter', 'Helvetica Neue', sans-serif;
  font-weight: 400;
  letter-spacing: -0.075em;
`

export const AlpinePanel = styled.div`
  padding: clamp(1.5rem, 4vw, 3rem);
  background: rgba(24, 48, 59, 0.96);
  box-shadow: 0 4px 18px rgba(5, 16, 22, 0.24);
`

const Content = styled.div`
  width: min(100%, 54rem);
  margin: clamp(2rem, 7svh, 5rem) auto 0;
  h1 {
    margin-bottom: clamp(1.5rem, 4svh, 3rem);
    font-family: 'Alpine Title', 'Inter', 'Helvetica Neue', sans-serif;
    font-size: clamp(3rem, 7vw, 5.5rem);
    font-weight: 400;
    line-height: 1.08;
    letter-spacing: -0.075em;
  }
  [data-page='offset'] & {
    width: min(100%, 70rem);
    display: grid;
    grid-template-columns: 32% minmax(0, 1fr);
    align-items: start;
    h1 {
      padding-top: 0.2em;
    }
    ${AlpinePanel} {
      margin-top: clamp(3rem, 9svh, 7rem);
    }
    @media (max-width: 860px) {
      display: block;
      ${AlpinePanel} {
        margin: 0 0 0 7%;
        padding: 1.25rem;
      }
    }
  }
  [data-page='print'] & {
    width: min(100%, 64rem);
    position: relative;
    h1 {
      padding-left: 5%;
    }
    ${AlpinePanel} {
      width: 81%;
      padding-right: 12%;
    }
    picture {
      position: absolute;
      right: 0;
      top: clamp(3rem, 9vw, 8rem);
      width: 27%;
      box-shadow: 0 12px 28px #07131c66;
    }
    img {
      display: block;
      width: 100%;
      height: auto;
    }
    @media (max-width: 860px) {
      h1 {
        margin: 0;
        padding: 0 0 2rem;
      }
      picture {
        top: 0;
        right: 4%;
        width: min(29%, 7rem);
      }
      ${AlpinePanel} {
        width: 96%;
        padding: 3rem 1.2rem 1.5rem;
      }
    }
  }
  [data-page='open'] & {
    width: min(100%, 36rem);
    margin-left: min(8vw, 7rem);
    ${AlpinePanel} {
      padding: 0;
      background: transparent;
      box-shadow: none;
    }
    @media (max-width: 860px) {
      margin-left: 0;
    }
  }
`

const Print = ({ name }) => {
  const photos = useAlpinePhotos()
  return <AlpinePhoto photo={photos[name]} position={name} width={320} />
}

const AlpinePage = ({ title, description, children }) => {
  const { preview } = useGalleryMode()
  const treatment = designFor('page', preview)
  const study = preview ? '?preview=' + encodeURIComponent(preview) : ''
  return (
    <Layout showHeader={false}>
      <Helmet>
        <title>{title} — Yuxiang Dai</title>
        <meta name="description" content={description} />
      </Helmet>
      <Shell data-page={treatment}>
        <AlpineBackground />
        <TopBar>
          <SiteName to={preview ? '/?preview=public' : '/'}>
            Yuxiang Dai
          </SiteName>
          <nav aria-label="Main navigation">
            <Link to={preview ? '/photos/?preview=public' : '/photos/'}>
              Photography
            </Link>
            <Link to={'/writing/' + study}>Writing</Link>
            <Link to={'/about/' + study}>About</Link>
          </nav>
        </TopBar>
        <Content>
          <h1>{title}</h1>
          {treatment === 'print' && (
            <Print name={title === 'About' ? 'forest' : 'ridge'} />
          )}
          <AlpinePanel>{children}</AlpinePanel>
        </Content>
      </Shell>
    </Layout>
  )
}

export default AlpinePage

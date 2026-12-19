import React from 'react'
import { graphql, useStaticQuery } from 'gatsby'
import Photograph from './photograph'
import printSizes from '../utils/print-sizes'

export const useAlpinePhotos = () =>
  useStaticQuery(graphql`
    query AlpinePhotos {
      tree: file(relativePath: { eq: "_DSC1603.jpg" }) {
        ...AlpinePrint
      }
      sunset: file(relativePath: { eq: "_DSC8263.jpg" }) {
        ...AlpinePrint
      }
      ridge: file(relativePath: { eq: "DSCF2770.jpg" }) {
        ...AlpinePrint
      }
      tusk: file(relativePath: { eq: "DSCF2721.jpg" }) {
        ...AlpinePrint
      }
      forest: file(relativePath: { eq: "DSCF2798.jpg" }) {
        ...AlpinePrint
      }
    }

    fragment AlpinePrint on File {
      relativePath
      childImageSharp {
        gatsbyImageData(
          layout: CONSTRAINED
          width: 800
          outputPixelDensities: [
            0.2
            0.3
            0.35
            0.42
            0.5
            0.6
            0.75
            1
            1.5
            2
          ]
          quality: 82
          avifOptions: { quality: 58 }
          placeholder: NONE
          formats: [WEBP, AVIF]
        )
      }
    }
  `)

export const AlpinePhoto = ({
  photo,
  position,
  width,
  alt = '',
  clear = false,
}) => {
  const image = photo.childImageSharp.gatsbyImageData
  const vertical = image.width < image.height
  // The unblurred backdrop needs a larger source than the frosted columns.
  const columnSize = vertical ? '70vh' : '150vh'

  return (
    <Photograph
      image={image}
      sizes={clear ? columnSize : printSizes(position, width)}
      originalSizes={printSizes(position)}
      alt={alt}
      fetchpriority={alt ? 'high' : 'auto'}
    />
  )
}

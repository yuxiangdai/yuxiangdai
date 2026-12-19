import React from 'react'
import styled from 'styled-components'
import Layout from '../components/layout'
import { graphql } from 'gatsby'
import Photograph from '../components/photograph'
import * as styles from '../styles/projects.module.css'

const ImageContainer = styled.div`
  display: block;
  margin-bottom: 0.8rem;
  img {
    display: block;
    height: auto;
  }
`

const ProjectImage = ({ photo, alt, loading = 'lazy' }) => (
  <ImageContainer>
    <Photograph
      className={styles.image}
      image={photo.childImageSharp.gatsbyImageData}
      alt={alt}
      sizes="(max-width: 840px) min(552px, calc(100vw - 78px)), min(328px, calc(28vw - 76px))"
      loading={loading}
    />
  </ImageContainer>
)

const Container = styled.div`
  margin: 0 auto;
  padding: 0px 1.0875rem 1.45rem;
  padding-top: 0;
  display: flex;
  max-width: 1440px;
  justify-content: center;
`

const ProjectsPage = ({ data }) => (
  <Layout>
    <h1 className={styles.pageTitle}>Projects</h1>
    <Container>
      <div className={styles.row}>
        <div className={styles.projectItem}>
          <h2>yuxiangdai.com</h2>
          <ProjectImage
            photo={data.image1}
            alt="Website design"
            loading="eager"
          />
          <p>
            I made this website as an experiment in using the React framework
            GatsbyJS and GraphQL. I first created a template for the website in
            Sketch, replicated the features I wanted in Javascript, and finally
            setup deployments using Github Pages and TravisCI. The photo above
            shows one of the original Sketch designs I based this site off of in
            the initial first design.
          </p>
        </div>
        <div className={styles.projectItem}>
          <h2>Ballance</h2>
          <ProjectImage
            photo={data.image2}
            alt="Ballance project"
            loading="eager"
          />
          <p>
            Ballance is a robotics project which uses feedback control and
            computer vision to balance a ping pong ball on a limited flat
            surface. I used OpenCV to create a HSV filter to track the ball
            position based on its color. The position data is sent to an Arduino
            which sends control signals to the servo motors.
          </p>
        </div>
        <div className={styles.projectItem}>
          <h2>TellORB</h2>
          <ProjectImage photo={data.tellorb} alt="TellORB project" />
          <p>
            TellORB was my final year thesis project. The idea was to use a DJI
            Tello drone to map an unknown indoor environment and allow for
            navigation commands to be sent on a 2D GUI interface using vSLAM
            (visual Simultaneous Localization and Mapping) in the form of
            ORB-SLAM2 and local path planning algorithms. An external Dell XPS13
            computer was used for egomotion estimation and a real-time interface
            to the drone using ROS (Robotics Operating System), UDP, and H264
            video decoding.
          </p>
        </div>
        <div className={styles.projectItem}>
          <h2>Uncanny</h2>
          <ProjectImage photo={data.uncanny} alt="Uncanny project" />
          <p>
            Uncanny was a soup and pop can sorting robot built upon the
            PIC18F4620 microcontroller. Soup cans were separated from pop cans
            based on their size. Soup cans were then sorted based on whether or
            not they still contained a label using conductive V-shaped
            detectors, which align the can and rotate to drop them into the
            corresponding bins. Pop cans were sorted based on whether or not
            they had pop tabs using a push-pull circular conductive detector
          </p>
        </div>
        <div className={styles.projectItem}>
          <h2>TurtleBot Projects</h2>
          <ProjectImage photo={data.turtlebot3} alt="TurtleBot project" />
          <p>
            Various projects were run on the TurtleBot 2 & 3 platforms. These
            include navigation of unknown environments using laser sensors,
            mapping of point cloud data using particle filters, global A* path
            planning, local obstacle avoidance and image detection & feature
            matching using a Microsoft Kinect sensor.
          </p>
        </div>
        <div className={styles.projectItem}>
          <h2>KUKA Robotic Arm</h2>
          <ProjectImage photo={data.kuka} alt="KUKA robotic arm" />
          <p>
            Simulations for a 6-axis robotic arm were run on the Robotics
            Toolbox for MATLAB. Solving the inverse kinematics in the simulation
            allowed for fine motor control of a real KUKA robotics arm. On the
            right, the arm is shown drawing various shapes and trajectories with
            a pencil.
          </p>
        </div>
      </div>
    </Container>
  </Layout>
)

export const query = graphql`
  fragment ProjectPicture on File {
    childImageSharp {
      gatsbyImageData(
        width: 600
        outputPixelDensities: [0.25, 0.5, 0.67, 1]
        quality: 84
        avifOptions: { quality: 60 }
        placeholder: NONE
        formats: [WEBP, AVIF]
      )
    }
  }

  query ProjectsPageQuery {
    image1: file(relativePath: { eq: "sketch_site.png" }) {
      ...ProjectPicture
    }

    image2: file(relativePath: { eq: "ballance.png" }) {
      ...ProjectPicture
    }

    uncanny: file(relativePath: { eq: "uncanny.png" }) {
      ...ProjectPicture
    }

    tellorb: file(relativePath: { eq: "tello.png" }) {
      ...ProjectPicture
    }

    kuka: file(relativePath: { eq: "kuka.png" }) {
      ...ProjectPicture
    }

    turtlebot3: file(relativePath: { eq: "turtle.png" }) {
      ...ProjectPicture
    }
  }
`

export default ProjectsPage

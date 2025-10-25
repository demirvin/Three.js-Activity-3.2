import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

/**
 * Base
 */
// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Galaxy
 */
const parameters = {}
parameters.count = 50000
parameters.size = 0.01
parameters.radius = 5
parameters.innerRadius = 2
parameters.randomness = 0.2
parameters.randomnessPower = 3
parameters.insideColor = '#ff8c00'  // Light orange
parameters.outsideColor = '#ff4500' // Dark orange

let geometry = null
let material = null
let points = null

const generateGalaxy = () => {
    // Destroy old galaxy
    if(points !== null) {
        geometry.dispose()
        material.dispose()
        scene.remove(points)
    }

    /**
     * Ring Galaxy Geometry
     */
    geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(parameters.count * 3)
    const colors = new Float32Array(parameters.count * 3)

    const colorInside = new THREE.Color(parameters.insideColor)
    const colorOutside = new THREE.Color(parameters.outsideColor)

    for(let i = 0; i < parameters.count; i++) {
        const i3 = i * 3
        
        // Generate radius between innerRadius and radius for ring shape
        const randomRadius = Math.random() * (parameters.radius - parameters.innerRadius) + parameters.innerRadius
        
        // Random angle for circular distribution
        const angle = Math.random() * Math.PI * 2
        
        // Random height variation for 3D effect
        const randomY = Math.pow(Math.random(), parameters.randomnessPower) * 
            (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * randomRadius

        // Add randomness to position
        const randomX = Math.pow(Math.random(), parameters.randomnessPower) * 
            (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * randomRadius
        const randomZ = Math.pow(Math.random(), parameters.randomnessPower) * 
            (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * randomRadius

        // Position particles in ring shape
        positions[i3] = Math.cos(angle) * randomRadius + randomX
        positions[i3 + 1] = randomY
        positions[i3 + 2] = Math.sin(angle) * randomRadius + randomZ

        // Color mixing based on distance from center
        const mixedColor = colorInside.clone()
        mixedColor.lerp(colorOutside, (randomRadius - parameters.innerRadius) / (parameters.radius - parameters.innerRadius))

        colors[i3] = mixedColor.r
        colors[i3 + 1] = mixedColor.g
        colors[i3 + 2] = mixedColor.b
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    /**
     * Material
     */
    material = new THREE.PointsMaterial({
        size: parameters.size,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true
    })

    /**
     * Points
     */
    points = new THREE.Points(geometry, material)
    scene.add(points)
}

generateGalaxy()


/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.x = 3
camera.position.y = 3
camera.position.z = 3
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animate
 */
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()
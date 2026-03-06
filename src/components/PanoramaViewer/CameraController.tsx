import { useRef, useEffect, useCallback } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useNavigationStore } from '../../stores/navigationStore';

interface CameraControllerProps {
  sensitivity?: number;
  minPitch?: number;
  maxPitch?: number;
}

export const CameraController: React.FC<CameraControllerProps> = ({
  sensitivity = 0.002,
  minPitch = -Math.PI / 2 + 0.1,
  maxPitch = Math.PI / 2 - 0.1,
}) => {
  const { camera, gl } = useThree();
  const isDragging = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const yaw = useRef(0);
  const pitch = useRef(0);
  const updateCameraRotation = useNavigationStore((state) => state.updateCameraRotation);

  const updateCamera = useCallback(() => {
    // Convert spherical coordinates to camera look direction
    const target = new THREE.Vector3();
    target.x = Math.sin(yaw.current) * Math.cos(pitch.current);
    target.y = Math.sin(pitch.current);
    target.z = Math.cos(yaw.current) * Math.cos(pitch.current);
    camera.lookAt(target);

    // Update store
    updateCameraRotation(yaw.current, pitch.current);
  }, [camera, updateCameraRotation]);

  const handleMouseDown = useCallback((event: MouseEvent) => {
    isDragging.current = true;
    previousMousePosition.current = { x: event.clientX, y: event.clientY };
  }, []);

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (!isDragging.current) return;

      const deltaX = event.clientX - previousMousePosition.current.x;
      const deltaY = event.clientY - previousMousePosition.current.y;

      yaw.current -= deltaX * sensitivity;
      pitch.current -= deltaY * sensitivity;

      // Clamp pitch
      pitch.current = Math.max(minPitch, Math.min(maxPitch, pitch.current));

      previousMousePosition.current = { x: event.clientX, y: event.clientY };
      updateCamera();
    },
    [sensitivity, minPitch, maxPitch, updateCamera]
  );

  // Touch support
  const handleTouchStart = useCallback((event: TouchEvent) => {
    if (event.touches.length === 1) {
      isDragging.current = true;
      previousMousePosition.current = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
      };
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    isDragging.current = false;
  }, []);

  const handleTouchMove = useCallback(
    (event: TouchEvent) => {
      if (!isDragging.current || event.touches.length !== 1) return;

      const touch = event.touches[0];
      const deltaX = touch.clientX - previousMousePosition.current.x;
      const deltaY = touch.clientY - previousMousePosition.current.y;

      yaw.current -= deltaX * sensitivity;
      pitch.current -= deltaY * sensitivity;

      // Clamp pitch
      pitch.current = Math.max(minPitch, Math.min(maxPitch, pitch.current));

      previousMousePosition.current = { x: touch.clientX, y: touch.clientY };
      updateCamera();
    },
    [sensitivity, minPitch, maxPitch, updateCamera]
  );

  useEffect(() => {
    const canvas = gl.domElement;

    // Mouse events
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);

    // Touch events
    canvas.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('touchmove', handleTouchMove);

    // Initial camera setup
    updateCamera();

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [
    gl.domElement,
    handleMouseDown,
    handleMouseUp,
    handleMouseMove,
    handleTouchStart,
    handleTouchEnd,
    handleTouchMove,
    updateCamera,
  ]);

  return null;
};

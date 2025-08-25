"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

const ParticlesBackground = () => {
  const { theme } = useTheme(); // Get the current theme
  const [config, setConfig] = useState(null);

  useEffect(() => {
    const loadParticles = async () => {
      if (typeof window !== "undefined") {
        const particlesJS = await import("particles.js");

        try {
          // Fetch JSON config file
          const response = await fetch("/particles-config.json");
          const baseConfig = await response.json();

          // Modify color based on theme
          const updatedConfig = {
            ...baseConfig,
            particles: {
              ...baseConfig.particles,
              color: { value: theme === "dark" ? "#00FFFF" : "#001F3F" },
              line_linked: {
                ...baseConfig.particles.line_linked,
                color: theme === "dark" ? "#00FFFF" : "#001F3F",
              },
              number: {
                ...baseConfig.particles.number,
                value: 150,
              },
            },
          };

          setConfig(updatedConfig);

          (window as any).particlesJS?.("particles-container", updatedConfig);
        } catch (error) {
          console.error("Failed to load particles config:", error);
        }
      }
    };

    loadParticles();
  }, [theme]); // Reload particles when theme changes

  return (
    <div className="fixed inset-0 -z-0">
      <div id="particles-container" className="absolute inset-0"></div>
    </div>
  );
};

export default ParticlesBackground;

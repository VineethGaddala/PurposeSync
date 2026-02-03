import React, { useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { Link } from 'react-router-dom';
import '../styles/ProfileCompletion.css';



function ProfileCompletion({ progress, onComplete }) {
  const radius = 50;
  const strokeWidth = 10;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const controls = useAnimation();

  const handleClick = (e) => {
    // If progress is 100, clicking "Done" should update it to 110 (or some other indicator of completion)
    if (progress === 100 && onComplete) {
      e.preventDefault(); // Prevent navigation only when 'Done' is clicked
      onComplete();
    }
  };

  // Animate the strokeDashoffset whenever the progress prop changes
  useEffect(() => {
    const newStrokeDashoffset = circumference - (progress / 100) * circumference;
    controls.start({
      strokeDashoffset: newStrokeDashoffset,
    });
  }, [progress, circumference, controls]);

  

  return (
        <div className={ progress>100? "d-none" : " items-center justify-center container mt-4  my-md-5" } >
      {/* Title */}
      <h4 className="text-center text-xl mb-6 font-medium " id="profile-completion-title">
        Complete basic profile
      </h4>

      {/* Circular Progress */}
      <div className="d-flex flex-column align-items-center justify-content-center mx-2">
        <div className=" w-32 h-32 d-flex items-center justify-center " style={{ position: 'relative' }}>
            <svg
            height={radius * 2}
            width={radius * 2}
            className="block mx-auto  my-3 d-flex items-center justify-center"
            style={{ transform: 'rotate(-90deg)' ,}}
            >
            {/* Background circle */}
            <circle
              stroke="#3a3a5a"
              // stroke="#b625b6"
              fill="transparent"
              strokeWidth={strokeWidth}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
              style={{ opacity: 0.5 , zIndex:'-1'}}
            />
            {/* Animated progress circle */}
            <motion.circle
              stroke="#958cf7"
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={controls} 
              strokeLinecap="round"
              transition={{ duration: 1, ease: "easeInOut" }}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />

          </svg>

          <p className="text-xl font-semibold" id="percentage-text" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
            {progress}%
          </p>
        </div>

        <Link to={progress === 95 ? '/user/reportGeneration' : '/user/detail1'} onClick={handleClick} className="btn btn-elevated mt-6text-white  text-white px-auto" id="pfl_button_1">
        {progress === 95? 'Complete' : 'Start' }

        </Link>
        
      </div>

    </div>
  );

}

export default ProfileCompletion;

import { MotionConfig } from 'framer-motion';
import WashChallenge from './WashChallenge';
import FabricCards from './FabricCards';
import FabricLab from './FabricLab';
import ProductShowcase from './ProductShowcase';

// THE CHALK&COAL FABRIC EXPERIENCE — loaded lazily from Home so GSAP / Framer Motion stay out of the first paint.
export default function FabricExperience() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="fe" id="fabric">
        <WashChallenge />
        <FabricCards />
        <FabricLab />
        <ProductShowcase />
      </div>
    </MotionConfig>
  );
}

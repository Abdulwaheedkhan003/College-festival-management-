import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import DayNightLighting from '../effects/DayNightLighting';
import RainEffect from '../effects/RainEffect';
import CrowdSimulation from '../effects/CrowdSimulation';
import CameraRig from '../camera/CameraRig';
import GroundsAndWalkways from './GroundsAndWalkways';
import StageZone from './StageZone';
import { AuditoriumZone, WarehouseZone, OpsCentreZone } from './BuildingsZones';
import { FoodCourtZone, VipZone, EntranceZone, ParkingZone } from './FestivalZones';
import EquipmentManager from '../equipment/EquipmentManager';

export default function VenueScene({
  zones,
  equipment,
  selectedZoneId,
  selectedEquipmentId,
  onSelectZone,
  onSelectEquipment,
  onArriveAtDestination,
  isRaining,
  isNight,
  stageFailure,
  crowdDensity,
  cameraGoal,
  autoRotate,
  onCameraGoalReached,
}) {
  const getZone = (id) => zones.find((z) => z.id === id);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [44, 38, 46], fov: 38, near: 0.5, far: 260 }}
      className="w-full h-full block"
      onPointerMissed={() => {
        onSelectZone(null);
        onSelectEquipment(null);
      }}
    >
      <DayNightLighting isNight={isNight} isRaining={isRaining} />
      <CameraRig
        cameraGoal={cameraGoal}
        autoRotate={autoRotate}
        onGoalReached={onCameraGoalReached}
      />

      <GroundsAndWalkways
        groundsZone={getZone('grounds')}
        selectedZoneId={selectedZoneId}
        onSelectZone={onSelectZone}
        isRaining={isRaining}
        isNight={isNight}
      />

      <StageZone
        zone={getZone('stage')}
        isSelected={selectedZoneId === 'stage'}
        onSelectZone={onSelectZone}
        isNight={isNight}
        stageFailure={stageFailure}
      />

      <AuditoriumZone
        zone={getZone('auditorium')}
        isSelected={selectedZoneId === 'auditorium'}
        onSelectZone={onSelectZone}
        isNight={isNight}
      />

      <WarehouseZone
        zone={getZone('warehouse')}
        isSelected={selectedZoneId === 'warehouse'}
        onSelectZone={onSelectZone}
        isNight={isNight}
      />

      <OpsCentreZone
        zone={getZone('ops-centre')}
        isSelected={selectedZoneId === 'ops-centre'}
        onSelectZone={onSelectZone}
        isNight={isNight}
      />

      <FoodCourtZone
        zone={getZone('food-court')}
        isSelected={selectedZoneId === 'food-court'}
        onSelectZone={onSelectZone}
        isNight={isNight}
      />

      <VipZone
        zone={getZone('vip')}
        isSelected={selectedZoneId === 'vip'}
        onSelectZone={onSelectZone}
        isNight={isNight}
      />

      <EntranceZone
        zone={getZone('entrance')}
        isSelected={selectedZoneId === 'entrance'}
        onSelectZone={onSelectZone}
        isNight={isNight}
      />

      <ParkingZone
        zone={getZone('parking')}
        isSelected={selectedZoneId === 'parking'}
        onSelectZone={onSelectZone}
        isNight={isNight}
      />

      <EquipmentManager
        equipment={equipment}
        selectedEquipmentId={selectedEquipmentId}
        onSelectEquipment={onSelectEquipment}
        onArriveAtDestination={onArriveAtDestination}
        isRaining={isRaining}
        isNight={isNight}
      />

      <CrowdSimulation densityKey={crowdDensity} isRaining={isRaining} />
      <RainEffect active={isRaining} />

      <Environment preset={isNight ? 'night' : 'city'} environmentIntensity={isNight ? 0.35 : 0.6} />

      <EffectComposer multisampling={0}>
        <Bloom
          intensity={isNight ? 0.65 : 0.3}
          luminanceThreshold={0.75}
          luminanceSmoothing={0.3}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.18} darkness={0.45} />
      </EffectComposer>
    </Canvas>
  );
}

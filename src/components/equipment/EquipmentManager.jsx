import EquipmentItem from './EquipmentItem';

export default function EquipmentManager({
  equipment,
  selectedEquipmentId,
  onSelectEquipment,
  onArriveAtDestination,
  isRaining,
  isNight,
}) {
  return (
    <group>
      {equipment.map((item) => (
        <EquipmentItem
          key={item.id}
          item={item}
          isSelected={selectedEquipmentId === item.id}
          onSelectEquipment={onSelectEquipment}
          onArriveAtDestination={onArriveAtDestination}
          isRaining={isRaining}
          isNight={isNight}
        />
      ))}
    </group>
  );
}

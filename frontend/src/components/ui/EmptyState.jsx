// src/components/ui/EmptyState.jsx
import PropTypes from "prop-types";
import { Activity, ChartColumn } from "lucide-react";
/**
 * EmptyState Component
 * Displays when there's no data to show
 *
 * Usage:
 * <EmptyState
 *   title="No courses yet"
 *   description="Start learning by enrolling in a course"
 *   icon={<ChartColumn />}
 * />
 */
function EmptyState({ title, description, icon = <Activity />, action = null }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="text-6xl mb-4 text-light-text-secondary">{icon}</div>
      <h3 className="text-xl font-display font-bold text-light-text mb-2">{title}</h3>
      <p className="text-light-text-secondary text-sm text-center max-w-sm mb-6">{description}</p>
      {action && (
        <div>
          {action}
        </div>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  icon: PropTypes.string,
  action: PropTypes.node,
};

export default EmptyState;

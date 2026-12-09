// The only status mark a Lab project carries (information architecture: no Live or Coming soon
// badges). A calm teal tinted pill with a live dot, so it reads cleanly in light and dark.
export function InProgressTag() {
  return (
    <span className="label-mono inline-flex items-center gap-2 rounded-full bg-teal-soft px-3 py-1 font-medium text-teal-text">
      <span className="size-1.5 rounded-full bg-live" aria-hidden="true" />
      In progress
    </span>
  );
}

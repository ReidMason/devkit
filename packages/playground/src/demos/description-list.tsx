import { DescriptionDetail, DescriptionList, DescriptionTerm } from "@reidmason/ui";
import { Themed } from "../themed";
export const title = "Description list";

export default function DescriptionListDemo() {
  return (
    <>
      <Themed title="DescriptionList: one pair per row">
        <DescriptionList>
          <DescriptionTerm>Status</DescriptionTerm>
          <DescriptionDetail>Airing</DescriptionDetail>
          <DescriptionTerm>Episodes</DescriptionTerm>
          <DescriptionDetail>28</DescriptionDetail>
        </DescriptionList>
      </Themed>
      <Themed title="DescriptionList: two pairs per row">
        <DescriptionList columns={2}>
          <DescriptionTerm>Status</DescriptionTerm>
          <DescriptionDetail>Airing</DescriptionDetail>
          <DescriptionTerm>Episodes</DescriptionTerm>
          <DescriptionDetail>28</DescriptionDetail>
          <DescriptionTerm>Studio</DescriptionTerm>
          <DescriptionDetail>Madhouse</DescriptionDetail>
          <DescriptionTerm>AniList</DescriptionTerm>
          <DescriptionDetail>154587</DescriptionDetail>
        </DescriptionList>
      </Themed>
    </>
  );
}

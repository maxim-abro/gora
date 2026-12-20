-- Take one snapshot before scrubbing existing answers and counting new votes separately.
LOCK TABLE choice_votes,choice_browsers IN SHARE ROW EXCLUSIVE MODE;
INSERT INTO anonymous_choices SELECT question_id,option_id,count(*) FROM choice_votes GROUP BY 1,2;
DO $$
DECLARE
  participants bigint;
  linked bigint;
BEGIN
  IF EXISTS ((SELECT question_id,option_id,count(*) FROM choice_votes GROUP BY 1,2)
             EXCEPT SELECT * FROM anonymous_choices) THEN RAISE EXCEPTION 'inconsistent option totals'; END IF;
  SELECT count(*),count(user_id) INTO participants,linked FROM choice_votes;
  UPDATE choice_votes SET option_id='';
  IF participants<>(SELECT count(*) FROM choice_votes) OR linked<>(SELECT count(user_id) FROM choice_votes)
     OR participants<>(SELECT coalesce(sum(votes),0) FROM anonymous_choices)
  THEN RAISE EXCEPTION 'inconsistent participation'; END IF;
END $$;
CREATE FUNCTION count_private_vote() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO anonymous_choices VALUES(NEW.question_id,NEW.option_id,1)
  ON CONFLICT(question_id,option_id) DO UPDATE SET votes=anonymous_choices.votes+1;
  NEW.option_id := '';
  RETURN NEW;
END;
$$;
CREATE TRIGGER anonymous_vote BEFORE INSERT ON choice_votes FOR EACH ROW EXECUTE FUNCTION count_private_vote();
ALTER TABLE choice_votes ADD CONSTRAINT choice_has_no_answer CHECK (option_id='');

INSERT INTO choice_credits SELECT user_id,count(*) FROM choice_votes WHERE user_id IS NOT NULL GROUP BY 1;
ALTER TABLE choice_votes ADD COLUMN participant bytea UNIQUE,
  ALTER COLUMN created_at DROP NOT NULL, ALTER COLUMN created_at DROP DEFAULT;
